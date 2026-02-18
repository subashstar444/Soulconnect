import React, { useCallback } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Platform, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useChat, Chat } from '@/contexts/ChatContext';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

function formatTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function ChatItem({ chat, userId }: { chat: Chat; userId: string }) {
  const { deleteChat } = useChat();
  const other = chat.participants.find(p => p.id !== userId);
  if (!other) return null;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/chat/[id]', params: { id: chat.id } });
  };

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (Platform.OS === 'web') {
      if (confirm('Delete this conversation?')) {
        deleteChat(chat.id);
      }
    } else {
      Alert.alert('Delete Chat', 'Remove this conversation?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteChat(chat.id) },
      ]);
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      onLongPress={handleLongPress}
      style={({ pressed }) => [styles.chatItem, pressed && styles.chatItemPressed]}
      testID={`chat-item-${chat.id}`}
    >
      <View style={styles.avatarContainer}>
        <Image source={{ uri: other.avatar }} style={styles.avatar} />
        {other.isOnline && <View style={styles.onlineDot} />}
      </View>
      <View style={styles.chatInfo}>
        <View style={styles.chatHeader}>
          <Text style={styles.chatName} numberOfLines={1}>{other.displayName}</Text>
          {chat.lastMessage && (
            <Text style={styles.chatTime}>{formatTime(chat.lastMessage.timestamp)}</Text>
          )}
        </View>
        <View style={styles.chatPreview}>
          <Text style={[styles.chatMessage, chat.unreadCount > 0 && styles.chatMessageUnread]} numberOfLines={1}>
            {chat.lastMessage
              ? (chat.lastMessage.senderId === userId ? 'You: ' : '') + chat.lastMessage.text
              : 'Start a conversation'}
          </Text>
          {chat.unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{chat.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

export default function ChatsScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { chats } = useChat();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const sortedChats = [...chats]
    .filter(c => c.participants.some(p => p.id === user?.id))
    .sort((a, b) => {
      const aTime = a.lastMessage?.timestamp ?? a.createdAt;
      const bTime = b.lastMessage?.timestamp ?? b.createdAt;
      return bTime - aTime;
    });

  const renderItem = useCallback(({ item }: { item: Chat }) => (
    <ChatItem chat={item} userId={user?.id ?? ''} />
  ), [user?.id]);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 12 }]}>
        <Text style={styles.headerTitle}>Chats</Text>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push('/(tabs)/discover');
          }}
          style={styles.headerButton}
        >
          <Ionicons name="create-outline" size={24} color={Colors.primary} />
        </Pressable>
      </View>

      <FlatList
        data={sortedChats}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          sortedChats.length === 0 && styles.emptyListContent,
          { paddingBottom: Platform.OS === 'web' ? 84 + 34 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={56} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No conversations yet</Text>
            <Text style={styles.emptySubtitle}>Discover new people and start chatting</Text>
            <Pressable
              onPress={() => router.push('/(tabs)/discover')}
              style={({ pressed }) => [styles.discoverButton, pressed && { opacity: 0.8 }]}
            >
              <Ionicons name="compass-outline" size={18} color="#fff" />
              <Text style={styles.discoverButtonText}>Discover People</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontFamily: 'Inter_700Bold', fontSize: 28, color: Colors.text },
  headerButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  listContent: { paddingHorizontal: 16 },
  emptyListContent: { flex: 1 },
  chatItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 4, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  chatItemPressed: { backgroundColor: 'rgba(108,92,231,0.06)' },
  avatarContainer: { position: 'relative', marginRight: 14 },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.online, borderWidth: 2, borderColor: Colors.background },
  chatInfo: { flex: 1 },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  chatName: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: Colors.text, flex: 1, marginRight: 8 },
  chatTime: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textMuted },
  chatPreview: { flexDirection: 'row', alignItems: 'center' },
  chatMessage: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, flex: 1 },
  chatMessageUnread: { fontFamily: 'Inter_500Medium', color: Colors.text },
  unreadBadge: { backgroundColor: Colors.primary, borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6, marginLeft: 8 },
  unreadText: { fontFamily: 'Inter_600SemiBold', fontSize: 11, color: '#fff' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.text, marginTop: 16, marginBottom: 6 },
  emptySubtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginBottom: 24 },
  discoverButton: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primary, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12 },
  discoverButtonText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: '#fff' },
});
