import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ChatUser {
  id: string;
  displayName: string;
  avatar: string;
  isOnline: boolean;
  lastSeen: number;
  bio: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  timestamp: number;
  read: boolean;
}

export interface Chat {
  id: string;
  participants: ChatUser[];
  lastMessage?: Message;
  unreadCount: number;
  createdAt: number;
}

interface ChatContextValue {
  chats: Chat[];
  discoverUsers: ChatUser[];
  getMessages: (chatId: string) => Promise<Message[]>;
  sendMessage: (chatId: string, senderId: string, text: string) => Promise<void>;
  createChat: (currentUser: ChatUser, otherUser: ChatUser) => Promise<string>;
  deleteChat: (chatId: string) => Promise<void>;
  markAsRead: (chatId: string) => Promise<void>;
  isLoading: boolean;
}

const ChatContext = createContext<ChatContextValue | null>(null);

const DEMO_USERS: ChatUser[] = [
  { id: 'demo1', displayName: 'Aria Chen', avatar: 'https://i.pravatar.cc/150?img=10', isOnline: true, lastSeen: Date.now(), bio: 'Digital artist & coffee lover' },
  { id: 'demo2', displayName: 'Marcus Rivera', avatar: 'https://i.pravatar.cc/150?img=11', isOnline: true, lastSeen: Date.now(), bio: 'Musician. Dreamer. Always creating.' },
  { id: 'demo3', displayName: 'Lena Park', avatar: 'https://i.pravatar.cc/150?img=16', isOnline: false, lastSeen: Date.now() - 3600000, bio: 'Travel enthusiast exploring the world' },
  { id: 'demo4', displayName: 'Jordan Blake', avatar: 'https://i.pravatar.cc/150?img=12', isOnline: true, lastSeen: Date.now(), bio: 'Fitness & mindfulness coach' },
  { id: 'demo5', displayName: 'Sofia Martinez', avatar: 'https://i.pravatar.cc/150?img=20', isOnline: false, lastSeen: Date.now() - 7200000, bio: 'Book worm & cat person' },
  { id: 'demo6', displayName: 'Kai Tanaka', avatar: 'https://i.pravatar.cc/150?img=14', isOnline: true, lastSeen: Date.now(), bio: 'Developer by day, gamer by night' },
  { id: 'demo7', displayName: 'Olivia James', avatar: 'https://i.pravatar.cc/150?img=25', isOnline: false, lastSeen: Date.now() - 1800000, bio: 'Yoga instructor & plant mom' },
  { id: 'demo8', displayName: 'Ethan Wu', avatar: 'https://i.pravatar.cc/150?img=15', isOnline: true, lastSeen: Date.now(), bio: 'Startup founder building the future' },
];

const AUTO_REPLIES = [
  "That's really interesting! Tell me more",
  "I completely agree with you on that",
  "Haha, that made my day!",
  "I was just thinking the same thing",
  "Let's catch up soon!",
  "That sounds amazing!",
  "I love that idea",
  "You always know the right thing to say",
  "Can't wait to hear more about it",
  "That's so cool!",
];

export function ChatProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    try {
      const data = await AsyncStorage.getItem('soulcall_chats');
      if (data) {
        setChats(JSON.parse(data));
      }
    } catch (e) {
      console.error('Failed to load chats:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveChats = async (updated: Chat[]) => {
    setChats(updated);
    await AsyncStorage.setItem('soulcall_chats', JSON.stringify(updated));
  };

  const getMessages = useCallback(async (chatId: string): Promise<Message[]> => {
    try {
      const data = await AsyncStorage.getItem(`soulcall_messages_${chatId}`);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }, []);

  const sendMessage = useCallback(async (chatId: string, senderId: string, text: string) => {
    const msgId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newMsg: Message = {
      id: msgId,
      chatId,
      senderId,
      text,
      timestamp: Date.now(),
      read: false,
    };

    const msgs = await getMessages(chatId);
    msgs.push(newMsg);
    await AsyncStorage.setItem(`soulcall_messages_${chatId}`, JSON.stringify(msgs));

    setChats(prev => {
      const updated = prev.map(c => {
        if (c.id === chatId) {
          return { ...c, lastMessage: newMsg };
        }
        return c;
      });
      AsyncStorage.setItem('soulcall_chats', JSON.stringify(updated));
      return updated;
    });

    setTimeout(async () => {
      const chat = chats.find(c => c.id === chatId);
      if (!chat) return;
      const otherUser = chat.participants.find(p => p.id !== senderId);
      if (!otherUser) return;

      const replyId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      const reply: Message = {
        id: replyId,
        chatId,
        senderId: otherUser.id,
        text: AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)],
        timestamp: Date.now(),
        read: false,
      };

      const currentMsgs = await getMessages(chatId);
      currentMsgs.push(reply);
      await AsyncStorage.setItem(`soulcall_messages_${chatId}`, JSON.stringify(currentMsgs));

      setChats(prev => {
        const updated = prev.map(c => {
          if (c.id === chatId) {
            return { ...c, lastMessage: reply, unreadCount: c.unreadCount + 1 };
          }
          return c;
        });
        AsyncStorage.setItem('soulcall_chats', JSON.stringify(updated));
        return updated;
      });
    }, 1500 + Math.random() * 2000);
  }, [chats, getMessages]);

  const createChat = useCallback(async (currentUser: ChatUser, otherUser: ChatUser): Promise<string> => {
    const existing = chats.find(c =>
      c.participants.some(p => p.id === currentUser.id) &&
      c.participants.some(p => p.id === otherUser.id)
    );
    if (existing) return existing.id;

    const chatId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newChat: Chat = {
      id: chatId,
      participants: [currentUser, otherUser],
      unreadCount: 0,
      createdAt: Date.now(),
    };

    const updated = [newChat, ...chats];
    await saveChats(updated);
    return chatId;
  }, [chats]);

  const deleteChat = useCallback(async (chatId: string) => {
    const updated = chats.filter(c => c.id !== chatId);
    await saveChats(updated);
    await AsyncStorage.removeItem(`soulcall_messages_${chatId}`);
  }, [chats]);

  const markAsRead = useCallback(async (chatId: string) => {
    setChats(prev => {
      const updated = prev.map(c => {
        if (c.id === chatId) return { ...c, unreadCount: 0 };
        return c;
      });
      AsyncStorage.setItem('soulcall_chats', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value = useMemo(() => ({
    chats,
    discoverUsers: DEMO_USERS,
    getMessages,
    sendMessage,
    createChat,
    deleteChat,
    markAsRead,
    isLoading,
  }), [chats, getMessages, sendMessage, createChat, deleteChat, markAsRead, isLoading]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
