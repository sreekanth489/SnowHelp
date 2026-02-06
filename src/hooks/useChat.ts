import { useState, useEffect } from 'react';
import { onMessages, getUserChats } from '../services/chatService';
import { Message, Chat } from '../types';

export function useMessages(chatId: string | undefined) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!chatId) return;
    setLoading(true);
    const unsubscribe = onMessages(chatId, (data) => {
      setMessages(data);
      setLoading(false);
    });
    return unsubscribe;
  }, [chatId]);

  return { messages, loading };
}

export function useChatList(userId: string | undefined) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getUserChats(userId);
      setChats(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [userId]);

  return { chats, loading, refresh };
}
