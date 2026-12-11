export type MessageStatus = 'sending' | 'sent' | 'read' | 'failed';

export type ChatMessage = {
  id: string;
  senderType: 'PASSENGER' | 'CAPTAIN';
  senderId: string;
  clientId?: string; // transient acknowledgement correlation only
  fromMe?: boolean; // client-derived convenience field, never persisted
  text: string;
  createdAt: string; // ISO
  status: MessageStatus;
};

// GET /orders/:id/messages
export type ChatData = {
  items: ChatMessage[]; // oldest first
  chatOpen: boolean; // false once the order is completed or cancelled
  captain: { name: string; phone: string | null; vehicle: string };
};

export type ConnectionState = 'connecting' | 'connected' | 'offline';

export type ChatChannel = {
  send: (clientId: string, text: string) => boolean; // false when SignalR isn't connected
  typing: () => void;
  markRead: () => void;
  close: () => void;
};

export type ChannelHandlers = {
  onStatus: (s: ConnectionState) => void;
  onMessage: (m: ChatMessage) => void;
  onAck: (clientId: string, id: string, createdAt: string) => void;
  onTyping: () => void;
  onRead: (at: string) => void;
  onClosed: () => void;
  onSendFailed: (clientId: string) => void;
};

export const quickReplies = ['أنا مستني', 'أنا برا', 'ثواني وجاي', 'ممكن تتصل بيا؟', 'شكرًا'];
