import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { getChannel } from './channels';
import {
  ACTION_LISTEN,
  dismissChannelNotification,
  notifyChannel,
  setupChatNotifications,
} from './chat-notifications';
import { useMockIncomingMessages } from './mock-incoming';
import type { Message, NewMessage } from './types';
import { ME_ID } from './types';

type ChatContextValue = {
  messages: Message[];
  addMessage: (message: NewMessage) => void;
  markRead: (ids: string[]) => void;
  /* Chat aperta sullo schermo: i suoi testi sono letti subito e non generano notifiche. */
  setActiveChannel: (channelId: string | null) => void;
};

const ChatContext = createContext<ChatContextValue | null>(null);

/** Tiene i messaggi (testo e audio) e gestisce le notifiche. Va messo nel layout principale. */
export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesRef = useRef<Message[]>([]);
  const activeChannelRef = useRef<string | null>(null);

  const update = useCallback((next: Message[]) => {
    messagesRef.current = next;
    setMessages(next);
  }, []);

  const addMessage = useCallback(
    (input: NewMessage) => {
      const active = activeChannelRef.current === input.channelId;
      const message: Message = {
        ...input,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: Date.now(),
        read: input.senderId === ME_ID || (input.kind === 'text' && active),
      };
      const next = [...messagesRef.current, message];
      update(next);

      const channel = getChannel(message.channelId);
      if (channel && message.senderId !== ME_ID && !active) {
        void notifyChannel(channel, next.filter((m) => m.channelId === channel.id && !m.read), next);
      }
    },
    [update],
  );

  const markRead = useCallback(
    (ids: string[]) => {
      const set = new Set(ids);
      update(messagesRef.current.map((m) => (set.has(m.id) ? { ...m, read: true } : m)));
    },
    [update],
  );

  const setActiveChannel = useCallback(
    (channelId: string | null) => {
      activeChannelRef.current = channelId;
      if (!channelId) return;
      void dismissChannelNotification(channelId);
      // Aprire la chat basta per leggere i testi; gli audio restano da ascoltare.
      const unreadText = messagesRef.current.filter((m) => m.channelId === channelId && m.kind === 'text' && !m.read);
      if (unreadText.length > 0) markRead(unreadText.map((m) => m.id));
    },
    [markRead],
  );

  useEffect(() => {
    void setupChatNotifications();
  }, []);

  // Tocco sulla notifica o su "Ascolta"/"Rispondi" → apre la chat (anche ad app appena avviata).
  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const channelId = response?.notification.request.content.data?.channelId;
    if (!response || typeof channelId !== 'string') return;
    router.push({
      pathname: '/chat/[channelId]',
      params: { channelId, autoplay: response.actionIdentifier === ACTION_LISTEN ? '1' : '0' },
    });
    Notifications.clearLastNotificationResponse();
  }, [response]);

  const getMessages = useCallback(() => messagesRef.current, []);
  useMockIncomingMessages(addMessage, getMessages);

  const value = useMemo(
    () => ({ messages, addMessage, markRead, setActiveChannel }),
    [messages, addMessage, markRead, setActiveChannel],
  );
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat va usato dentro <ChatProvider>');
  return ctx;
}

/** Messaggi non letti per canale: { [channelId]: n }. */
export function useUnreadCounts(): Record<string, number> {
  const { messages } = useChat();
  return useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of messages) if (!m.read) counts[m.channelId] = (counts[m.channelId] ?? 0) + 1;
    return counts;
  }, [messages]);
}
