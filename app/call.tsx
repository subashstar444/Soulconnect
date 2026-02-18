import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Platform, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import { useConnect } from '@/contexts/ConnectContext';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

type CallPhase = 'connecting' | 'ringing' | 'active' | 'ended';

export default function CallScreen() {
  const { userId, userName, userAvatar, callType } = useLocalSearchParams<{
    userId: string;
    userName: string;
    userAvatar: string;
    callType: 'audio' | 'video';
  }>();
  const insets = useSafeAreaInsets();
  const { user, deductBalance, addEarnings } = useAuth();
  const { addCallRecord } = useConnect();
  const [phase, setPhase] = useState<CallPhase>('connecting');
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const cost = callType === 'video' ? 8 : 4;
  const earning = callType === 'video' ? 2 : 1;
  const isExplorer = user?.role === 'explore';

  useEffect(() => {
    if (isExplorer && user) {
      if (user.walletBalance < cost) {
        if (Platform.OS === 'web') {
          alert('Insufficient balance. Please recharge your wallet.');
        } else {
          Alert.alert('Insufficient Balance', 'Please recharge your wallet to make calls.');
        }
        router.back();
        return;
      }
    }

    const connectTimeout = setTimeout(() => {
      setPhase('ringing');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 1500);

    const answerTimeout = setTimeout(() => {
      setPhase('active');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      if (isExplorer) {
        deductBalance(cost);
      } else {
        addEarnings(earning);
      }

      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }, 4000);

    return () => {
      clearTimeout(connectTimeout);
      clearTimeout(answerTimeout);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleEndCall = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase('ended');

    await addCallRecord({
      callerId: isExplorer ? (user?.id ?? '') : (userId ?? ''),
      receiverId: isExplorer ? (userId ?? '') : (user?.id ?? ''),
      callerName: isExplorer ? (user?.name ?? '') : (userName ?? ''),
      receiverName: isExplorer ? (userName ?? '') : (user?.name ?? ''),
      callerAvatar: isExplorer ? (user?.avatar ?? '') : (userAvatar ?? ''),
      receiverAvatar: isExplorer ? (userAvatar ?? '') : (user?.avatar ?? ''),
      type: callType ?? 'audio',
      status: phase === 'active' ? 'completed' : 'missed',
      duration,
      cost: isExplorer ? cost : 0,
      earning: isExplorer ? 0 : earning,
      timestamp: Date.now(),
    });

    setTimeout(() => router.back(), 1000);
  };

  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={callType === 'video' ? ['#1A0A3E', '#0F0F1A'] : ['#0A1A3E', '#0F0F1A']}
        style={[StyleSheet.absoluteFill, { pointerEvents: 'none' } as any]}
      />

      <View style={[styles.content, { paddingTop: insets.top + webTopInset + 40 }]}>
        <View style={styles.userSection}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: userAvatar }} style={styles.avatar} />
            {phase === 'connecting' && <View style={styles.pulseRing} />}
            {phase === 'ringing' && <View style={[styles.pulseRing, styles.pulseRingActive]} />}
            {phase === 'active' && (
              <LinearGradient
                colors={[Colors.success, 'rgba(0,210,160,0.3)']}
                style={styles.activeRing}
              />
            )}
          </View>

          <Text style={styles.userName}>{userName}</Text>

          <Text style={styles.callStatus}>
            {phase === 'connecting' ? 'Connecting...' :
             phase === 'ringing' ? 'Ringing...' :
             phase === 'active' ? formatTimer(duration) :
             'Call Ended'}
          </Text>

          <View style={styles.callTypeTag}>
            <Ionicons name={callType === 'video' ? 'videocam' : 'call'} size={14} color={Colors.primaryLight} />
            <Text style={styles.callTypeText}>{callType === 'video' ? 'Video Call' : 'Audio Call'}</Text>
            {isExplorer && phase !== 'ended' && (
              <Text style={styles.callCostText}>{'\u20B9'}{cost}</Text>
            )}
          </View>
        </View>

        <View style={[styles.controlsSection, { paddingBottom: insets.bottom + 40 }]}>
          {phase === 'active' && (
            <View style={styles.controlsRow}>
              <Pressable
                onPress={() => { setIsMuted(!isMuted); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                style={[styles.controlBtn, isMuted && styles.controlBtnActive]}
              >
                <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={24} color={isMuted ? Colors.text : Colors.textSecondary} />
                <Text style={styles.controlLabel}>{isMuted ? 'Unmute' : 'Mute'}</Text>
              </Pressable>

              <Pressable
                onPress={() => { setIsSpeaker(!isSpeaker); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                style={[styles.controlBtn, isSpeaker && styles.controlBtnActive]}
              >
                <Ionicons name={isSpeaker ? 'volume-high' : 'volume-medium'} size={24} color={isSpeaker ? Colors.text : Colors.textSecondary} />
                <Text style={styles.controlLabel}>Speaker</Text>
              </Pressable>

              {callType === 'video' && (
                <Pressable style={styles.controlBtn}>
                  <Ionicons name="camera-reverse" size={24} color={Colors.textSecondary} />
                  <Text style={styles.controlLabel}>Flip</Text>
                </Pressable>
              )}
            </View>
          )}

          {phase !== 'ended' && (
            <Pressable onPress={handleEndCall} style={({ pressed }) => [styles.endCallBtn, pressed && { opacity: 0.9, transform: [{ scale: 0.95 }] }]}>
              <Ionicons name="call" size={28} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flex: 1, justifyContent: 'space-between' },
  userSection: { alignItems: 'center', paddingTop: 40 },
  avatarContainer: { position: 'relative', marginBottom: 24 },
  avatar: { width: 120, height: 120, borderRadius: 60 },
  pulseRing: { position: 'absolute', top: -8, left: -8, right: -8, bottom: -8, borderRadius: 68, borderWidth: 2, borderColor: Colors.primaryLight, opacity: 0.4 },
  pulseRingActive: { borderColor: Colors.success, opacity: 0.6 },
  activeRing: { position: 'absolute', top: -4, left: -4, right: -4, bottom: -4, borderRadius: 64, opacity: 0.3 },
  userName: { fontFamily: 'Inter_700Bold', fontSize: 28, color: Colors.text, marginBottom: 8 },
  callStatus: { fontFamily: 'Inter_500Medium', fontSize: 18, color: Colors.textSecondary, marginBottom: 16 },
  callTypeTag: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(108,92,231,0.15)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  callTypeText: { fontFamily: 'Inter_500Medium', fontSize: 13, color: Colors.primaryLight },
  callCostText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: Colors.accent },
  controlsSection: { alignItems: 'center' },
  controlsRow: { flexDirection: 'row', gap: 28, marginBottom: 40 },
  controlBtn: { alignItems: 'center', gap: 6, width: 64, height: 64, justifyContent: 'center', borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)' },
  controlBtnActive: { backgroundColor: 'rgba(108,92,231,0.3)' },
  controlLabel: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.textSecondary },
  endCallBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.error, justifyContent: 'center', alignItems: 'center' },
});
