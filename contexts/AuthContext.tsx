import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  joinedAt: number;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  signup: (username: string, password: string, displayName: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AVATARS = [
  'https://i.pravatar.cc/150?img=1',
  'https://i.pravatar.cc/150?img=2',
  'https://i.pravatar.cc/150?img=3',
  'https://i.pravatar.cc/150?img=4',
  'https://i.pravatar.cc/150?img=5',
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('soulcall_user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (e) {
      console.error('Failed to load user:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username: string, _password: string): Promise<boolean> => {
    try {
      const usersData = await AsyncStorage.getItem('soulcall_users');
      const users: User[] = usersData ? JSON.parse(usersData) : [];
      const found = users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (found) {
        setUser(found);
        await AsyncStorage.setItem('soulcall_user', JSON.stringify(found));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const signup = async (username: string, _password: string, displayName: string): Promise<boolean> => {
    try {
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      const newUser: User = {
        id,
        username,
        displayName,
        avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
        bio: '',
        joinedAt: Date.now(),
      };

      const usersData = await AsyncStorage.getItem('soulcall_users');
      const users: User[] = usersData ? JSON.parse(usersData) : [];

      if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
        return false;
      }

      users.push(newUser);
      await AsyncStorage.setItem('soulcall_users', JSON.stringify(users));
      await AsyncStorage.setItem('soulcall_user', JSON.stringify(newUser));
      setUser(newUser);
      return true;
    } catch {
      return false;
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('soulcall_user');
    setUser(null);
  };

  const deleteAccount = async () => {
    if (!user) return;
    const usersData = await AsyncStorage.getItem('soulcall_users');
    const users: User[] = usersData ? JSON.parse(usersData) : [];
    const filtered = users.filter(u => u.id !== user.id);
    await AsyncStorage.setItem('soulcall_users', JSON.stringify(filtered));
    await AsyncStorage.removeItem('soulcall_user');
    const chatKeys = await AsyncStorage.getAllKeys();
    const chatRelated = chatKeys.filter(k => k.startsWith('soulcall_chat') || k.startsWith('soulcall_messages'));
    if (chatRelated.length > 0) {
      await AsyncStorage.multiRemove(chatRelated);
    }
    setUser(null);
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    await AsyncStorage.setItem('soulcall_user', JSON.stringify(updated));

    const usersData = await AsyncStorage.getItem('soulcall_users');
    const users: User[] = usersData ? JSON.parse(usersData) : [];
    const idx = users.findIndex(u => u.id === user.id);
    if (idx >= 0) {
      users[idx] = updated;
      await AsyncStorage.setItem('soulcall_users', JSON.stringify(users));
    }
  };

  const value = useMemo(() => ({
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    updateProfile,
    deleteAccount,
  }), [user, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
