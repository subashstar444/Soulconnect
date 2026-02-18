import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, TextInput, Platform } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useChat, ChatUser } from '@/contexts/ChatContext';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

function UserCard({ user: person, onConnect }: { user: ChatUser; onConnect: (user: ChatUser) => void }) {
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onConnect(person);
      }}
      style={({ pressed }) => [styles.userCard, pressed && styles.userCardPressed]}
      testID={`user-card-${person.id}`}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardAvatarWrap}>
          <Image source={{ uri: person.avatar }} style={styles.cardAvatar} />
          {person.isOnline && <View style={styles.onlineDot} />}
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{person.displayName}</Text>
          <Text style={styles.cardStatus}>
            {person.isOnline ? 'Online' : 'Last seen recently'}
          </Text>
        </View>
      </View>
      {person.bio ? <Text style={styles.cardBio} numberOfLines={2}>{person.bio}</Text> : null}
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onConnect(person);
        }}
        style={({ pressed }) => [styles.connectButton, pressed && { opacity: 0.8 }]}
      >
        <Ionicons name="chatbubble-outline" size={16} color="#fff" />
        <Text style={styles.connectText}>Message</Text>
      </Pressable>
    </Pressable>
  );
}

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { discoverUsers, createChat, chats } = useChat();
  const [search, setSearch] = useState('');
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const filteredUsers = useMemo(() => {
    return discoverUsers
      .filter(u => u.id !== user?.id)
      .filter(u => {
        if (!search.trim()) return true;
        return u.displayName.toLowerCase().includes(search.toLowerCase());
      });
  }, [discoverUsers, search, user?.id]);

  const handleConnect = async (person: ChatUser) => {
    if (!user) return;
    const currentUserAsChat: ChatUser = {
      id: user.id,
      displayName: user.displayName,
      avatar: user.avatar,
      isOnline: true,
      lastSeen: Date.now(),
      bio: user.bio,
    };

    const chatId = await createChat(currentUserAsChat, person);
    router.push({ pathname: '/chat/[id]', params: { id: chatId } });
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 12 }]}>
        <Text style={styles.headerTitle}>Discover</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search people..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </Pressable>
        )}
      </View>

      <FlatList
        data={filteredUsers}
        renderItem={({ item }) => <UserCard user={item} onConnect={handleConnect} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          filteredUsers.length === 0 && styles.emptyContent,
          { paddingBottom: Platform.OS === 'web' ? 84 + 34 : 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No users found</Text>
            <Text style={styles.emptySubtitle}>Try a different search term</Text>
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
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.inputBackground, borderRadius: 12, marginHorizontal: 16, paddingHorizontal: 14, height: 44, marginBottom: 12, gap: 8 },
  searchInput: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.text },
  listContent: { paddingHorizontal: 16, gap: 12 },
  emptyContent: { flex: 1 },
  userCard: { backgroundColor: Colors.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border },
  userCardPressed: { backgroundColor: Colors.cardLight, transform: [{ scale: 0.98 }] },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  cardAvatarWrap: { position: 'relative', marginRight: 12 },
  cardAvatar: { width: 48, height: 48, borderRadius: 24 },
  onlineDot: { position: 'absolute', bottom: 1, right: 1, width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.online, borderWidth: 2, borderColor: Colors.card },
  cardInfo: { flex: 1 },
  cardName: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: Colors.text },
  cardStatus: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  cardBio: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textSecondary, marginBottom: 12, lineHeight: 18 },
  connectButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: Colors.primary, borderRadius: 10, paddingVertical: 10 },
  connectText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: '#fff' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.text, marginTop: 16, marginBottom: 6 },
  emptySubtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
});
