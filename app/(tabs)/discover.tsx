import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, TextInput, Platform } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useConnect, ConnectUser } from '@/contexts/ConnectContext';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

function UserCard({ person, onAudioCall, onVideoCall }: {
  person: ConnectUser;
  onAudioCall: (user: ConnectUser) => void;
  onVideoCall: (user: ConnectUser) => void;
}) {
  return (
    <View style={styles.userCard}>
      <View style={styles.cardHeader}>
        <View style={styles.cardAvatarWrap}>
          <Image source={{ uri: person.avatar }} style={styles.cardAvatar} />
          {person.isOnline && <View style={styles.onlineDot} />}
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{person.name}</Text>
          <Text style={styles.cardAge}>{person.age} years old</Text>
          <Text style={styles.cardStatus}>
            {person.isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
      </View>
      {person.bio ? <Text style={styles.cardBio} numberOfLines={2}>{person.bio}</Text> : null}
      <View style={styles.callButtons}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onAudioCall(person);
          }}
          style={({ pressed }) => [styles.callButton, styles.audioCallBtn, pressed && { opacity: 0.8 }]}
        >
          <Ionicons name="call" size={18} color="#fff" />
          <Text style={styles.callBtnText}>Audio</Text>
          <Text style={styles.callPrice}>{'\u20B9'}4</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onVideoCall(person);
          }}
          style={({ pressed }) => [styles.callButton, styles.videoCallBtn, pressed && { opacity: 0.8 }]}
        >
          <Ionicons name="videocam" size={18} color="#fff" />
          <Text style={styles.callBtnText}>Video</Text>
          <Text style={styles.callPrice}>{'\u20B9'}8</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { getFilteredUsers } = useConnect();
  const [search, setSearch] = useState('');
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const users = useMemo(() => {
    if (!user) return [];
    return getFilteredUsers(user.gender, user.role);
  }, [user, getFilteredUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      if (!search.trim()) return true;
      return u.name.toLowerCase().includes(search.toLowerCase());
    });
  }, [users, search]);

  const handleAudioCall = (person: ConnectUser) => {
    router.push({ pathname: '/call', params: { userId: person.id, userName: person.name, userAvatar: person.avatar, callType: 'audio' } });
  };

  const handleVideoCall = (person: ConnectUser) => {
    router.push({ pathname: '/call', params: { userId: person.id, userName: person.name, userAvatar: person.avatar, callType: 'video' } });
  };

  if (user?.role === 'earn') {
    return (
      <View style={[styles.container, { paddingTop: insets.top + webTopInset + 40 }]}>
        <View style={styles.earnNotice}>
          <Ionicons name="information-circle-outline" size={48} color={Colors.primaryLight} />
          <Text style={styles.earnTitle}>Earn Mode Active</Text>
          <Text style={styles.earnDesc}>
            In Earn mode, you receive incoming calls from explorers. 
            You cannot browse profiles or initiate calls.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 12 }]}>
        <Text style={styles.headerTitle}>Discover</Text>
        <Text style={styles.headerSubtitle}>
          {user?.gender === 'male' ? 'Browse female profiles' : 'Browse male profiles'}
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name..."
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
        renderItem={({ item }) => (
          <UserCard person={item} onAudioCall={handleAudioCall} onVideoCall={handleVideoCall} />
        )}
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
  header: { paddingHorizontal: 20, paddingBottom: 4 },
  headerTitle: { fontFamily: 'Inter_700Bold', fontSize: 28, color: Colors.text },
  headerSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textSecondary, marginTop: 4, marginBottom: 8 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.inputBackground, borderRadius: 12, marginHorizontal: 16, paddingHorizontal: 14, height: 44, marginBottom: 12, gap: 8 },
  searchInput: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.text },
  listContent: { paddingHorizontal: 16, gap: 12 },
  emptyContent: { flex: 1 },
  userCard: { backgroundColor: Colors.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  cardAvatarWrap: { position: 'relative', marginRight: 12 },
  cardAvatar: { width: 52, height: 52, borderRadius: 26 },
  onlineDot: { position: 'absolute', bottom: 1, right: 1, width: 14, height: 14, borderRadius: 7, backgroundColor: Colors.online, borderWidth: 2, borderColor: Colors.card },
  cardInfo: { flex: 1 },
  cardName: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: Colors.text },
  cardAge: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.primaryLight, marginTop: 2 },
  cardStatus: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  cardBio: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textSecondary, marginBottom: 12, lineHeight: 18 },
  callButtons: { flexDirection: 'row', gap: 10 },
  callButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 10, paddingVertical: 11 },
  audioCallBtn: { backgroundColor: Colors.success },
  videoCallBtn: { backgroundColor: Colors.primary },
  callBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: '#fff' },
  callPrice: { fontFamily: 'Inter_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.text, marginTop: 16, marginBottom: 6 },
  emptySubtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  earnNotice: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  earnTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 20, color: Colors.text, marginTop: 16, marginBottom: 8 },
  earnDesc: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 21 },
});
