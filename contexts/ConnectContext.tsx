import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Gender, Language } from './AuthContext';

export interface ConnectUser {
  id: string;
  name: string;
  avatar: string;
  gender: Gender;
  age: number;
  isOnline: boolean;
  lastSeen: number;
  bio: string;
  languages: Language[];
  location?: { lat: number; lng: number };
}

export interface CallRecord {
  id: string;
  callerId: string;
  receiverId: string;
  callerName: string;
  receiverName: string;
  callerAvatar: string;
  receiverAvatar: string;
  type: 'audio' | 'video';
  status: 'completed' | 'missed' | 'rejected';
  duration: number;
  cost: number;
  earning: number;
  timestamp: number;
}

interface ConnectionLimits {
  [pairKey: string]: { audio: number; video: number };
}

interface ConnectContextValue {
  discoverUsers: ConnectUser[];
  callHistory: CallRecord[];
  addCallRecord: (record: Omit<CallRecord, 'id'>) => Promise<void>;
  getFilteredUsers: (gender: Gender, role: string) => ConnectUser[];
  isLoading: boolean;
  checkConnectionLimit: (userId: string, targetId: string, type: 'audio' | 'video') => boolean;
  recordConnection: (userId: string, targetId: string, type: 'audio' | 'video') => Promise<void>;
  getConnectionCount: (userId: string, targetId: string) => { audio: number; video: number };
  findRandomMatch: (userId: string, userGender: Gender, userLangs: Language[], userLoc: { lat: number; lng: number } | undefined, callType: 'audio' | 'video') => ConnectUser | null;
}

const ConnectContext = createContext<ConnectContextValue | null>(null);

const DEMO_FEMALES: ConnectUser[] = [
  { id: 'f1', name: 'Priya Sharma', avatar: 'https://i.pravatar.cc/150?img=10', gender: 'female', age: 24, isOnline: true, lastSeen: Date.now(), bio: 'Love music and dance', languages: ['Hindi', 'English'], location: { lat: 28.6139, lng: 77.2090 } },
  { id: 'f2', name: 'Ananya Patel', avatar: 'https://i.pravatar.cc/150?img=16', gender: 'female', age: 22, isOnline: true, lastSeen: Date.now(), bio: 'Travel enthusiast', languages: ['Hindi', 'English'], location: { lat: 19.0760, lng: 72.8777 } },
  { id: 'f3', name: 'Sneha Reddy', avatar: 'https://i.pravatar.cc/150?img=20', gender: 'female', age: 26, isOnline: false, lastSeen: Date.now() - 3600000, bio: 'Artist and dreamer', languages: ['Telugu', 'English', 'Hindi'], location: { lat: 17.3850, lng: 78.4867 } },
  { id: 'f4', name: 'Kavya Nair', avatar: 'https://i.pravatar.cc/150?img=25', gender: 'female', age: 23, isOnline: true, lastSeen: Date.now(), bio: 'Fitness and yoga lover', languages: ['Tamil', 'English'], location: { lat: 13.0827, lng: 80.2707 } },
  { id: 'f5', name: 'Riya Singh', avatar: 'https://i.pravatar.cc/150?img=26', gender: 'female', age: 25, isOnline: true, lastSeen: Date.now(), bio: 'Book lover and foodie', languages: ['Hindi', 'English'], location: { lat: 22.5726, lng: 88.3639 } },
  { id: 'f6', name: 'Meera Iyer', avatar: 'https://i.pravatar.cc/150?img=32', gender: 'female', age: 21, isOnline: false, lastSeen: Date.now() - 1800000, bio: 'Singer and songwriter', languages: ['Kannada', 'English', 'Tamil'], location: { lat: 12.9716, lng: 77.5946 } },
  { id: 'f7', name: 'Divya Gupta', avatar: 'https://i.pravatar.cc/150?img=44', gender: 'female', age: 27, isOnline: true, lastSeen: Date.now(), bio: 'Photography is my passion', languages: ['Hindi', 'English'], location: { lat: 26.9124, lng: 75.7873 } },
  { id: 'f8', name: 'Aisha Khan', avatar: 'https://i.pravatar.cc/150?img=45', gender: 'female', age: 24, isOnline: true, lastSeen: Date.now(), bio: 'Fashion and lifestyle', languages: ['Hindi', 'English'], location: { lat: 23.0225, lng: 72.5714 } },
];

const DEMO_MALES: ConnectUser[] = [
  { id: 'm1', name: 'Arjun Verma', avatar: 'https://i.pravatar.cc/150?img=11', gender: 'male', age: 25, isOnline: true, lastSeen: Date.now(), bio: 'Sports and tech enthusiast', languages: ['Hindi', 'English'], location: { lat: 28.7041, lng: 77.1025 } },
  { id: 'm2', name: 'Rahul Kumar', avatar: 'https://i.pravatar.cc/150?img=12', gender: 'male', age: 23, isOnline: true, lastSeen: Date.now(), bio: 'Musician and coder', languages: ['Hindi', 'English'], location: { lat: 19.0760, lng: 72.8777 } },
  { id: 'm3', name: 'Vikram Joshi', avatar: 'https://i.pravatar.cc/150?img=14', gender: 'male', age: 27, isOnline: false, lastSeen: Date.now() - 7200000, bio: 'Startup founder', languages: ['Kannada', 'English'], location: { lat: 12.9716, lng: 77.5946 } },
  { id: 'm4', name: 'Karthik Rajan', avatar: 'https://i.pravatar.cc/150?img=15', gender: 'male', age: 24, isOnline: true, lastSeen: Date.now(), bio: 'Adventure seeker', languages: ['Tamil', 'English'], location: { lat: 13.0827, lng: 80.2707 } },
  { id: 'm5', name: 'Aditya Mehta', avatar: 'https://i.pravatar.cc/150?img=33', gender: 'male', age: 22, isOnline: true, lastSeen: Date.now(), bio: 'Gamer and movie buff', languages: ['Hindi', 'English'], location: { lat: 23.0225, lng: 72.5714 } },
  { id: 'm6', name: 'Rohan Das', avatar: 'https://i.pravatar.cc/150?img=51', gender: 'male', age: 26, isOnline: false, lastSeen: Date.now() - 5400000, bio: 'Chef and traveler', languages: ['Hindi', 'English'], location: { lat: 22.5726, lng: 88.3639 } },
  { id: 'm7', name: 'Nikhil Saxena', avatar: 'https://i.pravatar.cc/150?img=52', gender: 'male', age: 28, isOnline: true, lastSeen: Date.now(), bio: 'Fitness coach', languages: ['Hindi', 'English'], location: { lat: 26.9124, lng: 75.7873 } },
  { id: 'm8', name: 'Siddharth Rao', avatar: 'https://i.pravatar.cc/150?img=53', gender: 'male', age: 23, isOnline: true, lastSeen: Date.now(), bio: 'Photographer and artist', languages: ['Telugu', 'English', 'Hindi'], location: { lat: 17.3850, lng: 78.4867 } },
];

const CONNECTION_LIMITS_KEY = 'soulconnect_connection_limits';
const MAX_CALLS_PER_TYPE = 2;

function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getPairKey(id1: string, id2: string): string {
  return [id1, id2].sort().join('_');
}

export function ConnectProvider({ children }: { children: ReactNode }) {
  const [callHistory, setCallHistory] = useState<CallRecord[]>([]);
  const [connectionLimits, setConnectionLimits] = useState<ConnectionLimits>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [callData, limitsData] = await Promise.all([
        AsyncStorage.getItem('soulconnect_calls'),
        AsyncStorage.getItem(CONNECTION_LIMITS_KEY),
      ]);
      if (callData) setCallHistory(JSON.parse(callData));
      if (limitsData) setConnectionLimits(JSON.parse(limitsData));
    } catch (e) {
      console.error('Failed to load data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const addCallRecord = useCallback(async (record: Omit<CallRecord, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newRecord: CallRecord = { ...record, id };
    setCallHistory(prev => {
      const updated = [newRecord, ...prev];
      AsyncStorage.setItem('soulconnect_calls', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const checkConnectionLimit = useCallback((userId: string, targetId: string, type: 'audio' | 'video'): boolean => {
    const key = getPairKey(userId, targetId);
    const counts = connectionLimits[key] || { audio: 0, video: 0 };
    const totalUsed = counts.audio + counts.video;
    if (totalUsed >= MAX_CALLS_PER_TYPE * 2) return false;
    if (counts[type] >= MAX_CALLS_PER_TYPE) return false;
    return true;
  }, [connectionLimits]);

  const recordConnection = useCallback(async (userId: string, targetId: string, type: 'audio' | 'video') => {
    setConnectionLimits(prev => {
      const key = getPairKey(userId, targetId);
      const current = prev[key] || { audio: 0, video: 0 };
      const updated = {
        ...prev,
        [key]: { ...current, [type]: current[type] + 1 },
      };
      AsyncStorage.setItem(CONNECTION_LIMITS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getConnectionCount = useCallback((userId: string, targetId: string): { audio: number; video: number } => {
    const key = getPairKey(userId, targetId);
    return connectionLimits[key] || { audio: 0, video: 0 };
  }, [connectionLimits]);

  const calculateMatchScore = useCallback((userLangs: Language[], userLoc: { lat: number; lng: number } | undefined, target: ConnectUser): number => {
    const commonLangs = userLangs.filter(l => target.languages.includes(l));
    if (commonLangs.length === 0) return -1;

    let score = 0;

    if (userLoc && target.location) {
      const distance = getDistanceKm(userLoc.lat, userLoc.lng, target.location.lat, target.location.lng);
      if (distance < 50) score += 40;
      else if (distance < 200) score += 30;
      else if (distance < 500) score += 20;
      else if (distance < 1000) score += 10;
    }

    score += Math.min(commonLangs.length * 12, 35);
    score += 15;

    return score;
  }, []);

  const findRandomMatch = useCallback((userId: string, userGender: Gender, userLangs: Language[], userLoc: { lat: number; lng: number } | undefined, callType: 'audio' | 'video'): ConnectUser | null => {
    const candidates = userGender === 'male' ? DEMO_FEMALES : DEMO_MALES;

    const eligible = candidates.filter(c => {
      const commonLangs = userLangs.filter(l => c.languages.includes(l));
      if (commonLangs.length === 0) return false;
      if (!checkConnectionLimit(userId, c.id, callType)) return false;
      return c.isOnline;
    });

    if (eligible.length === 0) return null;

    const scored = eligible.map(c => ({
      user: c,
      score: calculateMatchScore(userLangs, userLoc, c),
    })).filter(s => s.score >= 0).sort((a, b) => b.score - a.score);

    if (scored.length === 0) return null;

    const topCandidates = scored.slice(0, Math.min(3, scored.length));
    return topCandidates[Math.floor(Math.random() * topCandidates.length)].user;
  }, [checkConnectionLimit, calculateMatchScore]);

  const getFilteredUsers = useCallback((userGender: Gender, _role: string): ConnectUser[] => {
    if (userGender === 'male') return DEMO_FEMALES;
    return DEMO_MALES;
  }, []);

  const discoverUsers = useMemo(() => [...DEMO_FEMALES, ...DEMO_MALES], []);

  const value = useMemo(() => ({
    discoverUsers,
    callHistory,
    addCallRecord,
    getFilteredUsers,
    isLoading,
    checkConnectionLimit,
    recordConnection,
    getConnectionCount,
    findRandomMatch,
  }), [discoverUsers, callHistory, addCallRecord, getFilteredUsers, isLoading, checkConnectionLimit, recordConnection, getConnectionCount, findRandomMatch]);

  return <ConnectContext.Provider value={value}>{children}</ConnectContext.Provider>;
}

export function useConnect() {
  const ctx = useContext(ConnectContext);
  if (!ctx) throw new Error('useConnect must be used within ConnectProvider');
  return ctx;
}
