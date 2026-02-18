import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, TextInput, ScrollView, Platform, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout, updateProfile, deleteAccount } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.displayName ?? '');
  const [editBio, setEditBio] = useState(user?.bio ?? '');
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const handleSave = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateProfile({ displayName: editName.trim(), bio: editBio.trim() });
    setIsEditing(false);
  };

  const handleLogout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (Platform.OS === 'web') {
      if (confirm('Are you sure you want to sign out?')) {
        logout().then(() => router.replace('/welcome'));
      }
    } else {
      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: () => logout().then(() => router.replace('/welcome')) },
      ]);
    }
  };

  const handleDeleteAccount = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (Platform.OS === 'web') {
      if (confirm('Are you sure you want to delete your account? This action is permanent and cannot be undone. All your data, messages, and profile will be permanently removed.')) {
        deleteAccount().then(() => router.replace('/welcome'));
      }
    } else {
      Alert.alert(
        'Delete Account',
        'This action is permanent and cannot be undone. All your data, messages, and profile will be permanently removed.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete Account', style: 'destructive', onPress: () => deleteAccount().then(() => router.replace('/welcome')) },
        ]
      );
    }
  };

  if (!user) return null;

  const joinedDate = new Date(user.joinedAt).toLocaleDateString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + webTopInset, paddingBottom: Platform.OS === 'web' ? 84 + 34 : 120 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Profile</Text>
        <Pressable onPress={() => {
          if (isEditing) {
            handleSave();
          } else {
            setIsEditing(true);
            setEditName(user.displayName);
            setEditBio(user.bio);
          }
        }}>
          <Ionicons name={isEditing ? 'checkmark' : 'create-outline'} size={24} color={Colors.primary} />
        </Pressable>
      </View>

      <View style={styles.profileSection}>
        <LinearGradient
          colors={[Colors.primary, Colors.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarRing}
        >
          <View style={styles.avatarInner}>
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
          </View>
        </LinearGradient>

        {isEditing ? (
          <TextInput
            style={styles.nameInput}
            value={editName}
            onChangeText={setEditName}
            placeholder="Display Name"
            placeholderTextColor={Colors.textMuted}
            autoFocus
          />
        ) : (
          <Text style={styles.name}>{user.displayName}</Text>
        )}
        <Text style={styles.username}>@{user.username}</Text>

        {isEditing ? (
          <TextInput
            style={styles.bioInput}
            value={editBio}
            onChangeText={setEditBio}
            placeholder="Write a bio..."
            placeholderTextColor={Colors.textMuted}
            multiline
            maxLength={150}
          />
        ) : (
          user.bio ? <Text style={styles.bio}>{user.bio}</Text> : (
            <Text style={styles.bioPlaceholder}>Tap edit to add a bio</Text>
          )
        )}
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Ionicons name="calendar-outline" size={20} color={Colors.primaryLight} />
          <Text style={styles.statLabel}>Joined</Text>
          <Text style={styles.statValue}>{joinedDate}</Text>
        </View>
      </View>

      <View style={styles.menuSection}>
        <MenuItem icon="notifications-outline" label="Notifications" onPress={() => {}} />
        <MenuItem icon="shield-checkmark-outline" label="Privacy Policy" onPress={() => router.push('/privacy')} />
        <MenuItem icon="reader-outline" label="Terms of Use" onPress={() => router.push('/terms')} />
        <MenuItem icon="information-circle-outline" label="About SoulCall" onPress={() => router.push('/about')} />
        <MenuItem icon="help-circle-outline" label="Help & Support" onPress={() => {}} />
      </View>

      <View style={styles.dangerSection}>
        <Pressable onPress={handleLogout} style={({ pressed }) => [styles.logoutButton, pressed && { opacity: 0.8 }]} testID="logout-button">
          <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </Pressable>

        <Pressable onPress={handleDeleteAccount} style={({ pressed }) => [styles.deleteButton, pressed && { opacity: 0.8 }]} testID="delete-account-button">
          <Ionicons name="trash-outline" size={20} color="#FF1744" />
          <Text style={styles.deleteText}>Delete Account</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function MenuItem({ icon, label, onPress }: { icon: any; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}>
      <Ionicons name={icon} size={22} color={Colors.textSecondary} />
      <Text style={styles.menuLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  headerTitle: { fontFamily: 'Inter_700Bold', fontSize: 28, color: Colors.text },
  profileSection: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 20 },
  avatarRing: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', padding: 3 },
  avatarInner: { width: '100%', height: '100%', borderRadius: 48, overflow: 'hidden', backgroundColor: Colors.background },
  avatar: { width: '100%', height: '100%' },
  name: { fontFamily: 'Inter_700Bold', fontSize: 22, color: Colors.text, marginTop: 14 },
  nameInput: { fontFamily: 'Inter_600SemiBold', fontSize: 20, color: Colors.text, marginTop: 14, textAlign: 'center', backgroundColor: Colors.inputBackground, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, minWidth: 200, borderWidth: 1, borderColor: Colors.border },
  username: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  bio: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, marginTop: 12, textAlign: 'center', lineHeight: 20, paddingHorizontal: 20 },
  bioPlaceholder: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textMuted, marginTop: 12, fontStyle: 'italic' as const },
  bioInput: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.text, marginTop: 12, textAlign: 'center', backgroundColor: Colors.inputBackground, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, minWidth: 260, minHeight: 60, borderWidth: 1, borderColor: Colors.border },
  statsRow: { flexDirection: 'row', justifyContent: 'center', paddingHorizontal: 20, marginBottom: 24 },
  statItem: { alignItems: 'center', gap: 4, backgroundColor: Colors.card, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 24, borderWidth: 1, borderColor: Colors.border },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textSecondary },
  statValue: { fontFamily: 'Inter_500Medium', fontSize: 13, color: Colors.text },
  menuSection: { marginHorizontal: 16, backgroundColor: Colors.card, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', marginBottom: 24 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  menuItemPressed: { backgroundColor: Colors.cardLight },
  menuLabel: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.text, flex: 1, marginLeft: 12 },
  dangerSection: { marginHorizontal: 16, gap: 12, marginBottom: 24 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, backgroundColor: 'rgba(255,82,82,0.08)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,82,82,0.2)' },
  logoutText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.error },
  deleteButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, backgroundColor: 'rgba(255,23,68,0.06)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,23,68,0.15)' },
  deleteText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: '#FF1744' },
});
