import React, { useCallback } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useAuth } from '@/contexts/AuthContext';
import { useConnect, CallRecord } from '@/contexts/ConnectContext';
import Colors from '@/constants/colors';

function formatTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function CallItem({ record, userId }: { record: CallRecord; userId: string }) {
  const isOutgoing = record.callerId === userId;
  const otherName = isOutgoing ? record.receiverName : record.callerName;
  const otherAvatar = isOutgoing ? record.receiverAvatar : record.callerAvatar;

  return (
    <View style={styles.callItem}>
      <Image source={{ uri: otherAvatar }} style={styles.avatar} />
      <View style={styles.callInfo}>
        <Text style={styles.callName} numberOfLines={1}>{otherName}</Text>
        <View style={styles.callMeta}>
          <Ionicons
            name={record.status === 'missed' ? 'call-outline' : record.status === 'rejected' ? 'close-circle-outline' : record.type === 'video' ? 'videocam-outline' : 'call-outline'}
            size={14}
            color={record.status === 'missed' ? Colors.error : record.status === 'completed' ? Colors.success : Colors.textMuted}
          />
          <Text style={[styles.callStatus, record.status === 'missed' && { color: Colors.error }]}>
            {record.status === 'completed' ? `${record.type === 'video' ? 'Video' : 'Audio'} - ${formatDuration(record.duration)}` :
             record.status === 'missed' ? 'Missed' : 'Rejected'}
          </Text>
          {record.status === 'completed' && (
            <Text style={styles.callCost}>
              {record.earning > 0 ? `+\u20B9${record.earning}` : `-\u20B9${record.cost}`}
            </Text>
          )}
        </View>
      </View>
      <Text style={styles.callTime}>{formatTime(record.timestamp)}</Text>
    </View>
  );
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { callHistory } = useConnect();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const isEarner = user?.role === 'earn';

  const filteredHistory = callHistory.filter(c =>
    c.callerId === user?.id || c.receiverId === user?.id
  );

  const renderItem = useCallback(({ item }: { item: CallRecord }) => (
    <CallItem record={item} userId={user?.id ?? ''} />
  ), [user?.id]);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 12 }]}>
        <Text style={styles.headerTitle}>{isEarner ? 'Incoming Calls' : 'Call History'}</Text>
      </View>

      <FlatList
        data={filteredHistory}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          filteredHistory.length === 0 && styles.emptyListContent,
          { paddingBottom: Platform.OS === 'web' ? 84 + 34 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="call-outline" size={56} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No calls yet</Text>
            <Text style={styles.emptySubtitle}>
              {isEarner
                ? 'Incoming calls will appear here when someone connects with you'
                : 'Start discovering people and make your first call'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  headerTitle: { fontFamily: 'Inter_700Bold', fontSize: 28, color: Colors.text },
  listContent: { paddingHorizontal: 16 },
  emptyListContent: { flex: 1 },
  callItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 4, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  avatar: { width: 48, height: 48, borderRadius: 24, marginRight: 14 },
  callInfo: { flex: 1 },
  callName: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: Colors.text, marginBottom: 4 },
  callMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  callStatus: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textSecondary },
  callCost: { fontFamily: 'Inter_500Medium', fontSize: 13, color: Colors.primaryLight, marginLeft: 4 },
  callTime: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textMuted },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.text, marginTop: 16, marginBottom: 6 },
  emptySubtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
});
