import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Gender = 'male' | 'female';
export type Role = 'explore' | 'earn';
export type Language = 'Tamil' | 'English' | 'Hindi' | 'Kannada' | 'Malayalam' | 'Telugu';

export interface User {
  id: string;
  name: string;
  phone: string;
  dateOfBirth: string;
  gender: Gender;
  role: Role;
  avatar: string;
  bio: string;
  joinedAt: number;
  isVerified: boolean;
  walletBalance: number;
  earnings: number;
  isOnline: boolean;
  location?: { lat: number; lng: number };
  languages: Language[];
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phone: string) => Promise<boolean>;
  loginWithPhone: (phone: string) => Promise<User | null>;
  signup: (data: {
    name: string;
    phone: string;
    dateOfBirth: string;
    gender: Gender;
    role: Role;
    avatar?: string;
    languages?: Language[];
    bio?: string;
  }) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  deleteAccount: () => Promise<void>;
  addBalance: (amount: number) => Promise<void>;
  deductBalance: (amount: number) => Promise<boolean>;
  addEarnings: (amount: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const MALE_AVATARS = [
  'https://i.pravatar.cc/150?img=11',
  'https://i.pravatar.cc/150?img=12',
  'https://i.pravatar.cc/150?img=14',
  'https://i.pravatar.cc/150?img=15',
  'https://i.pravatar.cc/150?img=33',
];
const FEMALE_AVATARS = [
  'https://i.pravatar.cc/150?img=10',
  'https://i.pravatar.cc/150?img=16',
  'https://i.pravatar.cc/150?img=20',
  'https://i.pravatar.cc/150?img=25',
  'https://i.pravatar.cc/150?img=26',
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('soulconnect_current_user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch {}
    setIsLoading(false);
  };

  const loginWithPhone = async (phone: string): Promise<User | null> => {
    try {
      const usersData = await AsyncStorage.getItem('soulconnect_users');
      const users: User[] = usersData ? JSON.parse(usersData) : [];
      const found = users.find(u => u.phone === phone);
      if (found) {
        setUser(found);
        await AsyncStorage.setItem('soulconnect_current_user', JSON.stringify(found));
        return found;
      }
      return null;
    } catch {
      return null;
    }
  };

  const login = async (phone: string): Promise<boolean> => {
    const found = await loginWithPhone(phone);
    return !!found;
  };

  const signup = async (data: {
    name: string;
    phone: string;
    dateOfBirth: string;
    gender: Gender;
    role: Role;
    avatar?: string;
    languages?: Language[];
    bio?: string;
  }): Promise<boolean> => {
    try {
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      const avatars = data.gender === 'male' ? MALE_AVATARS : FEMALE_AVATARS;
      const newUser: User = {
        id,
        name: data.name,
        phone: data.phone,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        role: data.role,
        avatar: data.avatar || avatars[Math.floor(Math.random() * avatars.length)],
        bio: data.bio || '',
        joinedAt: Date.now(),
        isVerified: data.role === 'explore',
        walletBalance: data.role === 'explore' ? 50 : 0,
        earnings: 0,
        isOnline: true,
        languages: data.languages || ['English'],
      };

      const usersData = await AsyncStorage.getItem('soulconnect_users');
      const users: User[] = usersData ? JSON.parse(usersData) : [];

      if (users.find(u => u.phone === data.phone)) {
        return false;
      }

      users.push(newUser);
      await AsyncStorage.setItem('soulconnect_users', JSON.stringify(users));
      await AsyncStorage.setItem('soulconnect_current_user', JSON.stringify(newUser));
      setUser(newUser);
      return true;
    } catch {
      return false;
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('soulconnect_current_user');
    setUser(null);
  };

  const deleteAccount = async () => {
    if (!user) return;
    const usersData = await AsyncStorage.getItem('soulconnect_users');
    const users: User[] = usersData ? JSON.parse(usersData) : [];
    const filtered = users.filter(u => u.id !== user.id);
    await AsyncStorage.setItem('soulconnect_users', JSON.stringify(filtered));
    const allKeys = await AsyncStorage.getAllKeys();
    const appKeys = allKeys.filter(k => k.startsWith('soulconnect_call') || k.startsWith('soulconnect_chat'));
    if (appKeys.length > 0) await AsyncStorage.multiRemove(appKeys);
    await AsyncStorage.removeItem('soulconnect_current_user');
    setUser(null);
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);

    const usersData = await AsyncStorage.getItem('soulconnect_users');
    const users: User[] = usersData ? JSON.parse(usersData) : [];
    const idx = users.findIndex(u => u.id === user.id);
    if (idx >= 0) {
      users[idx] = updated;
      await AsyncStorage.setItem('soulconnect_users', JSON.stringify(users));
    }
    await AsyncStorage.setItem('soulconnect_current_user', JSON.stringify(updated));
  };

  const addBalance = async (amount: number) => {
    if (!user) return;
    await updateProfile({ walletBalance: user.walletBalance + amount });
  };

  const deductBalance = async (amount: number): Promise<boolean> => {
    if (!user || user.walletBalance < amount) return false;
    await updateProfile({ walletBalance: user.walletBalance - amount });
    return true;
  };

  const addEarnings = async (amount: number) => {
    if (!user) return;
    await updateProfile({ earnings: user.earnings + amount });
  };

  const value = useMemo(() => ({
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    loginWithPhone,
    signup,
    logout,
    updateProfile,
    deleteAccount,
    addBalance,
    deductBalance,
    addEarnings,
  }), [user, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
