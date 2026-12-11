import { request } from '@/shared/api/client';
import { env } from '@/shared/config/env';
import {
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
  type HubConnection,
} from '@microsoft/signalr';
import { secureStorage, storageKeys } from '@/shared/lib/storage';
import type {
  ChannelHandlers,
  ChatChannel,
  ChatData,
  ChatMessage,
} from '@/entities/chat/model/chat-types';

// Set to false to use the real backend and SignalR while developing.
const USE_MOCK = __DEV__;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- History ----------

export function fetchHistory(orderId: string): Promise<ChatData> {
  if (USE_MOCK) {
    return wait(300).then(() => ({
      items: [
        {
          id: 'm1',
          senderType: 'CAPTAIN',
          senderId: 'dev-captain-id',
          text: 'السلام عليكم، أنا محمود كابتنك. في الطريق للمحل.',
          createdAt: new Date(Date.now() - 4 * 60_000).toISOString(),
          status: 'read' as const,
        },
      ],
      chatOpen: true,
      captain: { name: 'محمود حسن', phone: '01012345678', vehicle: 'تويوتا كورولا، أبيض' },
    }));
  }
  return request<ChatData>({ method: 'GET', url: `/orders/${orderId}/messages` });
}

// ---------- Mock channel: acks, then a typing indicator, then a reply ----------

const MOCK_REPLIES = ['تمام، حاضر', 'ثواني وأكون عندك', 'أنا وصلت قدام المحل', 'تمام يا فندم'];

export function openMockChannel(h: ChannelHandlers): ChatChannel {
  let n = 0;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));
  later(() => h.onStatus('connected'), 400);
  return {
    send: (clientId) => {
      later(() => h.onAck(clientId, `srv-${clientId}`, new Date().toISOString()), 400);
      later(() => h.onTyping(), 1000);
      later(() => {
        h.onRead(new Date().toISOString());
        h.onMessage({
          id: `cap-${Date.now()}`,
          senderType: 'CAPTAIN',
          senderId: 'dev-captain-id',
          text: MOCK_REPLIES[n++ % MOCK_REPLIES.length],
          createdAt: new Date().toISOString(),
          status: 'sent',
        });
      }, 2600);
      return true;
    },
    typing: () => {},
    markRead: () => {},
    close: () => timers.forEach(clearTimeout),
  };
}

// ---------- Real channel: SignalR with reconnect ----------

export function openSignalRChannel(orderId: string, h: ChannelHandlers): ChatChannel {
  let connection: HubConnection | null = null;
  let closed = false;
  let attempt = 0;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let lastTyping = 0;

  const scheduleReconnect = () => {
    if (closed || retryTimer) return;
    const delay = Math.min(15_000, 1000 * 2 ** attempt++);
    retryTimer = setTimeout(() => {
      retryTimer = undefined;
      void connect();
    }, delay);
  };

  const connect = async () => {
    h.onStatus(attempt === 0 ? 'connecting' : 'offline');
    try {
      const accessToken = await secureStorage.get(storageKeys.accessToken);
      if (closed) return;
      if (!accessToken) throw new Error('Chat connection requires an access token');

      const hub = new HubConnectionBuilder()
        .withUrl(env.chatHubUrl, {
          accessTokenFactory: async () =>
            (await secureStorage.get(storageKeys.accessToken)) ?? accessToken,
        })
        .withAutomaticReconnect([0, 2_000, 5_000, 10_000])
        .configureLogging(__DEV__ ? LogLevel.Warning : LogLevel.Error)
        .build();
      connection = hub;

      hub.on('MessageReceived', (value: unknown) => {
        if (isChatMessage(value)) h.onMessage(value);
        else console.error('Ignoring invalid SignalR chat message');
      });
      hub.on('MessageAcknowledged', (value: unknown) => {
        if (
          !isRecord(value) ||
          typeof value.clientId !== 'string' ||
          typeof value.id !== 'string' ||
          typeof value.createdAt !== 'string'
        ) {
          console.error('Ignoring invalid SignalR chat acknowledgement');
          return;
        }
        h.onAck(value.clientId, value.id, value.createdAt);
      });
      hub.on('CaptainTyping', () => h.onTyping());
      hub.on('MessagesRead', (value: unknown) => {
        if (!isRecord(value) || typeof value.at !== 'string') {
          console.error('Ignoring invalid SignalR chat read receipt');
          return;
        }
        h.onRead(value.at);
      });
      hub.on('ChatClosed', () => h.onClosed());
      hub.onreconnecting(() => h.onStatus('offline'));
      hub.onreconnected(async () => {
        try {
          await hub.invoke('JoinOrderChat', orderId);
          attempt = 0;
          h.onStatus('connected');
        } catch (error) {
          if (!closed) {
            h.onStatus('offline');
            console.error('Failed to rejoin the order chat', error);
            try {
              await hub.stop();
            } catch (stopError) {
              console.error('Failed to stop the disconnected chat hub', stopError);
            }
          }
        }
      });
      hub.onclose((error) => {
        if (closed) return;
        h.onStatus('offline');
        if (error) console.error('Chat SignalR connection closed', error);
        scheduleReconnect();
      });

      await hub.start();
      if (closed) {
        await hub.stop();
        return;
      }
      await hub.invoke('JoinOrderChat', orderId);
      clearTimeout(retryTimer);
      retryTimer = undefined;
      attempt = 0;
      h.onStatus('connected');
    } catch (error) {
      if (closed) return;
      h.onStatus('offline');
      console.error('Failed to connect to the chat hub', error);
      if (connection && connection.state !== HubConnectionState.Disconnected) {
        try {
          await connection.stop();
        } catch (stopError) {
          console.error('Failed to stop the disconnected chat hub', stopError);
        }
      }
      scheduleReconnect();
    }
  };

  const invoke = (method: string, ...args: unknown[]) => {
    if (connection?.state !== HubConnectionState.Connected) return false;
    void connection.invoke(method, ...args).catch((error) => {
      if (!closed) console.error(`Chat hub method ${method} failed`, error);
    });
    return true;
  };

  connect();

  return {
    send: (clientId, text) => {
      if (connection?.state !== HubConnectionState.Connected) return false;
      void connection.invoke('SendMessage', orderId, clientId, text).catch((error) => {
        if (closed) return;
        console.error('Failed to send chat message', error);
        h.onSendFailed(clientId);
      });
      return true;
    },
    typing: () => {
      if (Date.now() - lastTyping > 2500) {
        lastTyping = Date.now();
        invoke('SendTyping', orderId);
      }
    },
    markRead: () => {
      invoke('MarkRead', orderId);
    },
    close: () => {
      closed = true;
      clearTimeout(retryTimer);
      if (connection?.state === HubConnectionState.Connected) {
        void connection
          .invoke('LeaveOrderChat', orderId)
          .catch((error) => console.error('Failed to leave the order chat', error))
          .finally(async () => {
            try {
              await connection?.stop();
            } catch (error) {
              console.error('Failed to stop the chat hub', error);
            }
          });
      } else {
        void connection?.stop();
      }
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    (value.clientId === undefined || typeof value.clientId === 'string') &&
    (value.senderType === 'PASSENGER' || value.senderType === 'CAPTAIN') &&
    typeof value.senderId === 'string' &&
    typeof value.text === 'string' &&
    typeof value.createdAt === 'string' &&
    ['sending', 'sent', 'read', 'failed'].includes(String(value.status))
  );
}
