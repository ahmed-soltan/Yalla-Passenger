import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchHistory, openMockChannel, openSignalRChannel } from '@/entities/chat/api/chat-api';
import { useCurrentUser } from '@/shared/services/use-current-user';
import type {
  ChannelHandlers,
  ChatChannel,
  ChatData,
  ChatMessage,
  ConnectionState,
} from '@/entities/chat/model/chat-types';

const SEND_TIMEOUT_MS = 8000;

export function useChat(orderId: string) {
  const queryClient = useQueryClient();
  const { data: user } = useCurrentUser();
  const key = useMemo(() => ['chat', orderId] as const, [orderId]);
  const history = useQuery({
    queryKey: key,
    queryFn: () => fetchHistory(orderId),
    staleTime: Infinity,
  });
  const [connection, setConnection] = useState<ConnectionState>('connecting');
  const channelRef = useRef<ChatChannel | null>(null);
  const [typing, setTyping] = useState(false);
  const [typingAt, setTypingAt] = useState<number | null>(null);
  const edit = useCallback(
    (fn: (items: ChatMessage[]) => ChatMessage[], extra?: Partial<ChatData>) =>
      queryClient.setQueryData<ChatData>(key, (old) =>
        old ? { ...old, ...extra, items: fn(old.items) } : old
      ),
    [key, queryClient]
  );
  useEffect(() => {
    if (!user?.id || !history.data) return;
    edit((items) =>
      items.map((item) => ({
        ...item,
        fromMe: item.senderType === 'PASSENGER' && item.senderId === user.id,
      }))
    );
  }, [edit, history.data, user?.id]);

  useEffect(() => {
    if (!history.isSuccess) return;
    let channel: ChatChannel;
    const handlers: ChannelHandlers = {
      onStatus: setConnection,
      onMessage: (message) => {
        setTyping(false);
        edit((items) =>
          items.some((item) => item.id === message.id)
            ? items
            : [
                ...items,
                {
                  ...message,
                  fromMe: message.senderType === 'PASSENGER' && message.senderId === user?.id,
                },
              ]
        );
        channel.markRead();
      },
      onAck: (clientId, id, createdAt) =>
        edit((items) =>
          items.map((item) =>
            item.clientId === clientId ? { ...item, id, createdAt, status: 'sent' } : item
          )
        ),
      onTyping: () => {
        setTyping(true);
        setTypingAt(Date.now());
      },
      onRead: (at) =>
        edit((items) =>
          items.map((item) =>
            item.fromMe && item.status === 'sent' && item.createdAt <= at
              ? { ...item, status: 'read' }
              : item
          )
        ),
      onClosed: () => edit((items) => items, { chatOpen: false }),
      onSendFailed: (clientId) =>
        edit((items) =>
          items.map((item) =>
            item.clientId === clientId && item.status === 'sending'
              ? { ...item, status: 'failed' }
              : item
          )
        ),
    };
    channel = __DEV__ ? openMockChannel(handlers) : openSignalRChannel(orderId, handlers);
    channelRef.current = channel;
    channel.markRead();
    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [edit, history.isSuccess, orderId, user?.id]);

  useEffect(() => {
    if (typingAt == null) return;
    const timeout = setTimeout(() => setTyping(false), 3000);
    return () => clearTimeout(timeout);
  }, [typingAt]);

  const deliver = (clientId: string, text: string) => {
    if (!channelRef.current?.send(clientId, text)) {
      edit((items) =>
        items.map((item) => (item.clientId === clientId ? { ...item, status: 'failed' } : item))
      );
      return;
    }
    setTimeout(() => {
      edit((items) =>
        items.map((item) =>
          item.clientId === clientId && item.status === 'sending'
            ? { ...item, status: 'failed' }
            : item
        )
      );
    }, SEND_TIMEOUT_MS);
  };

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const clientId = `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    edit((items) => [
      ...items,
      {
        id: clientId,
        clientId,
        senderType: 'PASSENGER',
        senderId: user?.id ?? 'current-passenger',
        fromMe: true,
        text: clean,
        createdAt: new Date().toISOString(),
        status: 'sending',
      },
    ]);
    deliver(clientId, clean);
  };

  const retry = (clientId: string) => {
    const message = history.data?.items.find((item) => item.clientId === clientId);
    if (!message) return;
    edit((items) =>
      items.map((item) => (item.clientId === clientId ? { ...item, status: 'sending' } : item))
    );
    deliver(clientId, message.text);
  };

  return {
    history,
    connection,
    typing,
    send,
    retry,
    notifyTyping: () => channelRef.current?.typing(),
  };
}
