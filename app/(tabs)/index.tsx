import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, TextInput, Platform, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useConnect, ConnectUser } from '@/contexts/ConnectContext';
import { useAuth, Language } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

function UserCard({ person, onAudioCall, onVideoCall, audioCounts, videoCounts }: {
  person: ConnectUser;
  onAudioCall: (user: ConnectUser) => void;
  onVideoCall: (user: ConnectUser) => void;
  audioCounts: number;
  videoCounts: number;
}) {
  const audioLimitReached = audioCounts >= 2;
  const videoLimitReached = videoCounts >= 2;
  const totalLimitReached = audioCounts + videoCounts >= 4;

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

      {person.languages && person.languages.length > 0 && (
        <View style={styles.languageTags}>
          {person.languages.map(lang => (
            <View key={lang} style={styles.langTag}>
              <Text style={styles.langTagText}>{lang}</Text>
            </View>
          ))}
        </View>
      )}

      {(audioCounts > 0 || videoCounts > 0) && (
        <View style={styles.limitBadges}>
          <View style={[styles.limitBadge, audioLimitReached && styles.limitBadgeExhausted]}>
            <Ionicons name="call" size={11} color={audioLimitReached ? '#FF1744' : Colors.textSecondary} />
            <Text style={[styles.limitBadgeText, audioLimitReached && styles.limitBadgeTextExhausted]}>
              {audioCounts}/2 audio
            </Text>
          </View>
          <View style={[styles.limitBadge, videoLimitReached && styles.limitBadgeExhausted]}>
            <Ionicons name="videocam" size={11} color={videoLimitReached ? '#FF1744' : Colors.textSecondary} />
            <Text style={[styles.limitBadgeText, videoLimitReached && styles.limitBadgeTextExhausted]}>
              {videoCounts}/2 video
            </Text>
          </View>
        </View>
      )}

      <View style={styles.callButtons}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onAudioCall(person);
          }}
          style={({ pressed }) => [
            styles.callButton,
            styles.audioCallBtn,
            (audioLimitReached || totalLimitReached) && styles.callButtonDisabled,
            pressed && { opacity: 0.8 },
          ]}
          disabled={audioLimitReached || totalLimitReached}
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
          style={({ pressed }) => [
            styles.callButton,
            styles.videoCallBtn,
            (videoLimitReached || totalLimitReached) && styles.callButtonDisabled,
            pressed && { opacity: 0.8 },
          ]}
          disabled={videoLimitReached || totalLimitReached}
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
  const { getFilteredUsers, checkConnectionLimit, getConnectionCount, findRandomMatch } = useConnect();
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
    if (!user) return;
    if (!checkConnectionLimit(user.id, person.id, 'audio')) {
      const counts = getConnectionCount(user.id, person.id);
      const totalUsed = counts.audio + counts.video;
      if (totalUsed >= 4) {
        Alert.alert('Connection limit reached', `You have reached the maximum of 4 total calls with ${person.name}.`);
      } else {
        Alert.alert('Connection limit reached', `You can only make 2 audio calls with ${person.name}.`);
      }
      return;
    }
    router.push({ pathname: '/call', params: { userId: person.id, userName: person.name, userAvatar: person.avatar, callType: 'audio' } });
  };

  const handleVideoCall = (person: ConnectUser) => {
    if (!user) return;
    if (!checkConnectionLimit(user.id, person.id, 'video')) {
      const counts = getConnectionCount(user.id, person.id);
      const totalUsed = counts.audio + counts.video;
      if (totalUsed >= 4) {
        Alert.alert('Connection limit reached', `You have reached the maximum of 4 total calls with ${person.name}.`);
      } else {
        Alert.alert('Connection limit reached', `You can only make 2 video calls with ${person.name}.`);
      }
      return;
    }
    router.push({ pathname: '/call', params: { userId: person.id, userName: person.name, userAvatar: person.avatar, callType: 'video' } });
  };

  const handleRandomCall = (type: 'audio' | 'video') => {
    if (!user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const match = findRandomMatch(
      user.id,
      user.gender,
      user.languages || ['English'] as Language[],
      user.location,
      type
    );

    if (!match) {
      Alert.alert(
        'No Match Found',
        'No compatible users are available right now. Try again later.',
        [{ text: 'OK' }]
      );
      return;
    }

    router.push({
      pathname: '/call',
      params: {
        userId: match.id,
        userName: match.name,
        userAvatar: match.avatar,
        callType: type,
      },
    });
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

      <View style={styles.randomCallSection}>
        <Text style={styles.randomCallTitle}>Quick Connect</Text>
        <Text style={styles.randomCallSubtitle}>Auto-match based on your preferences</Text>
        <View style={styles.randomCallButtons}>
          <Pressable
            onPress={() => handleRandomCall('audio')}
            style={({ pressed }) => [styles.randomCallBtn, styles.randomAudioBtn, pressed && { opacity: 0.8 }]}
          >
            <Ionicons name="headset" size={24} color="#fff" />
            <Text style={styles.randomCallBtnText}>Random Audio</Text>
            <Text style={styles.randomCallPrice}>{'\u20B9'}4</Text>
          </Pressable>
          <Pressable
            onPress={() => handleRandomCall('video')}
            style={({ pressed }) => [styles.randomCallBtn, styles.randomVideoBtn, pressed && { opacity: 0.8 }]}
          >
            <Ionicons name="videocam" size={24} color="#fff" />
            <Text style={styles.randomCallBtnText}>Random Video</Text>
            <Text style={styles.randomCallPrice}>{'\u20B9'}8</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={filteredUsers}
        renderItem={({ item }) => {
          const counts = user ? getConnectionCount(user.id, item.id) : { audio: 0, video: 0 };
          return (
            <UserCard
              person={item}
              onAudioCall={handleAudioCall}
              onVideoCall={handleVideoCall}
              audioCounts={counts.audio}
              videoCounts={counts.video}
            />
          );
        }}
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
  limitBadges: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  limitBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  limitBadgeExhausted: { backgroundColor: 'rgba(255,23,68,0.1)' },
  limitBadgeText: { fontFamily: 'Inter_500Medium', fontSize: 11, color: Colors.textSecondary },
  limitBadgeTextExhausted: { color: '#FF1744' },
  callButtons: { flexDirection: 'row', gap: 10 },
  callButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 10, paddingVertical: 11 },
  callButtonDisabled: { opacity: 0.35 },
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
  randomCallSection: { marginHorizontal: 16, marginBottom: 16, backgroundColor: Colors.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border },
  randomCallTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: Colors.text, marginBottom: 4 },
  randomCallSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textSecondary, marginBottom: 12 },
  randomCallButtons: { flexDirection: 'row' as const, gap: 10 },
  randomCallBtn: { flex: 1, alignItems: 'center' as const, justifyContent: 'center' as const, paddingVertical: 14, borderRadius: 12, gap: 4 },
  randomAudioBtn: { backgroundColor: Colors.success },
  randomVideoBtn: { backgroundColor: Colors.primary },
  randomCallBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: '#fff' },
  randomCallPrice: { fontFamily: 'Inter_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  languageTags: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 6, marginBottom: 10 },
  langTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: 'rgba(0,210,160,0.1)' },
  langTagText: { fontFamily: 'Inter_500Medium', fontSize: 11, color: Colors.success },
});
