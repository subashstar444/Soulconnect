import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, TextInput, ScrollView, Platform, Alert, Modal } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import { MALE_AVATAR_OPTIONS, FEMALE_AVATAR_OPTIONS } from '@/constants/avatars';
import * as Haptics from 'expo-haptics';

const DELETE_REASONS = [
  'Not satisfied with app',
  'Found a better alternative',
  'Privacy concerns',
  'Technical issues',
  'Other',
];

function AvatarModalItem({ item, isSelected, onPress }: { item: { id: string; url: string }; isSelected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.avatarItem, isSelected && styles.avatarItemSelected]}>
      <Image source={{ uri: item.url }} style={styles.avatarImage} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout, updateProfile, deleteAccount } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name ?? '');
  const [editBio, setEditBio] = useState(user?.bio ?? '');
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteStep, setDeleteStep] = useState(1);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const isEarner = user?.role === 'earn';

  const handleSave = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateProfile({ name: editName.trim(), bio: editBio.trim() });
    setIsEditing(false);
  };

  const handleAvatarPress = () => {
    if (isEditing) {
      setShowAvatarModal(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleSelectAvatar = async (url: string) => {
    await updateProfile({ avatar: url });
    setShowAvatarModal(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await updateProfile({ avatar: result.assets[0].uri });
        setShowAvatarModal(false);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch {
    }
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
    setDeleteStep(1);
    setSelectedReasons([]);
    setShowDeleteModal(true);
  };

  const toggleReason = (reason: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedReasons(prev =>
      prev.includes(reason) ? prev.filter(r => r !== reason) : [...prev, reason]
    );
  };

  const handleConfirmDelete = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setShowDeleteModal(false);
    await deleteAccount();
    router.replace('/welcome');
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeleteStep(1);
    setSelectedReasons([]);
  };

  if (!user) return null;

  const joinedDate = new Date(user.joinedAt).toLocaleDateString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const age = Math.floor((Date.now() - new Date(user.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000));

  const walletBalance = user.walletBalance ?? 0;
  const earnings = user.earnings ?? 0;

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
            setEditName(user.name);
            setEditBio(user.bio);
          }
        }}>
          <Ionicons name={isEditing ? 'checkmark' : 'create-outline'} size={24} color={Colors.primary} />
        </Pressable>
      </View>

      <View style={styles.profileSection}>
        <Pressable onPress={handleAvatarPress} disabled={!isEditing}>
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
          {isEditing && (
            <View style={styles.cameraOverlay}>
              <Ionicons name="camera" size={16} color="#fff" />
            </View>
          )}
        </Pressable>

        {isEditing ? (
          <TextInput
            style={styles.nameInput}
            value={editName}
            onChangeText={setEditName}
            placeholder="Your Name"
            placeholderTextColor={Colors.textMuted}
            autoFocus
          />
        ) : (
          <Text style={styles.name}>{user.name}</Text>
        )}

        <View style={styles.tagRow}>
          <View style={[styles.tag, { backgroundColor: user.gender === 'male' ? 'rgba(100,149,237,0.15)' : 'rgba(255,107,107,0.15)' }]}>
            <Ionicons name={user.gender === 'male' ? 'male' : 'female'} size={14} color={user.gender === 'male' ? '#6495ED' : Colors.accent} />
            <Text style={[styles.tagText, { color: user.gender === 'male' ? '#6495ED' : Colors.accent }]}>
              {user.gender === 'male' ? 'Male' : 'Female'}
            </Text>
          </View>
          <View style={[styles.tag, { backgroundColor: 'rgba(108,92,231,0.15)' }]}>
            <Ionicons name={user.role === 'earn' ? 'cash-outline' : 'compass-outline'} size={14} color={Colors.primaryLight} />
            <Text style={[styles.tagText, { color: Colors.primaryLight }]}>
              {user.role === 'earn' ? 'Earner' : 'Explorer'}
            </Text>
          </View>
          <View style={[styles.tag, { backgroundColor: 'rgba(255,255,255,0.06)' }]}>
            <Text style={[styles.tagText, { color: Colors.textSecondary }]}>{age} yrs</Text>
          </View>
          {user.languages && user.languages.length > 0 && (
            <View style={[styles.tag, { backgroundColor: 'rgba(0,210,160,0.1)' }]}>
              <Ionicons name="language-outline" size={14} color={Colors.success} />
              <Text style={[styles.tagText, { color: Colors.success }]}>{user.languages.join(', ')}</Text>
            </View>
          )}
        </View>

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
          <Text style={styles.statValue}>{'\u20B9'}{isEarner ? user.earnings : user.walletBalance}</Text>
          <Text style={styles.statLabel}>{isEarner ? 'Earnings' : 'Balance'}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{joinedDate}</Text>
          <Text style={styles.statLabel}>Joined</Text>
        </View>
      </View>

      {isEarner && !user.isVerified && (
        <Pressable
          onPress={() => router.push('/verification')}
          style={({ pressed }) => [styles.verifyBanner, pressed && { opacity: 0.9 }]}
        >
          <Ionicons name="shield-checkmark-outline" size={22} color="#FFB74D" />
          <View style={styles.verifyBannerInfo}>
            <Text style={styles.verifyBannerTitle}>Verification Required</Text>
            <Text style={styles.verifyBannerDesc}>Complete verification to start earning</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#FFB74D" />
        </Pressable>
      )}

      <View style={styles.menuSection}>
        {isEarner && (
          <MenuItem icon="shield-checkmark-outline" label="Earn Verification" onPress={() => router.push('/verification')} />
        )}
        <MenuItem icon="shield-checkmark-outline" label="Privacy Policy" onPress={() => router.push('/privacy')} />
        <MenuItem icon="reader-outline" label="Terms of Use" onPress={() => router.push('/terms')} />
        <MenuItem icon="information-circle-outline" label="About SoulConnect" onPress={() => router.push('/about')} />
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

      <Modal
        visible={showAvatarModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAvatarModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowAvatarModal(false)}>
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Avatar</Text>
              <Pressable onPress={() => setShowAvatarModal(false)}>
                <Ionicons name="close" size={24} color={Colors.text} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.modalAvatarGrid} showsVerticalScrollIndicator={false}>
              {(user?.gender === 'female' ? FEMALE_AVATAR_OPTIONS : MALE_AVATAR_OPTIONS).map((item) => (
                <AvatarModalItem
                  key={item.id}
                  item={item}
                  isSelected={user.avatar === item.url}
                  onPress={() => handleSelectAvatar(item.url)}
                />
              ))}
            </ScrollView>

            <Pressable onPress={handlePickFromGallery} style={({ pressed }) => [styles.modalGalleryButton, pressed && { opacity: 0.8 }]}>
              <Ionicons name="images-outline" size={20} color={Colors.primaryLight} />
              <Text style={styles.modalGalleryText}>Choose from Gallery</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={showDeleteModal}
        transparent={false}
        animationType="slide"
        onRequestClose={closeDeleteModal}
      >
        <View style={styles.deleteModalContainer}>
          <View style={[styles.deleteModalHeader, { paddingTop: insets.top + 12 }]}>
            <Pressable onPress={() => {
              if (deleteStep > 1) {
                setDeleteStep(deleteStep - 1);
              } else {
                closeDeleteModal();
              }
            }}>
              <Ionicons name={deleteStep > 1 ? 'arrow-back' : 'close'} size={24} color={Colors.text} />
            </Pressable>
            <Text style={styles.deleteModalStepIndicator}>Step {deleteStep} of 3</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.deleteProgressBar}>
            <View style={[styles.deleteProgressFill, { width: `${(deleteStep / 3) * 100}%` as any }]} />
          </View>

          <ScrollView style={styles.deleteModalBody} contentContainerStyle={styles.deleteModalBodyContent} showsVerticalScrollIndicator={false}>
            {deleteStep === 1 && (
              <View>
                <View style={styles.deleteStepIconWrap}>
                  <Ionicons name="chatbubble-ellipses-outline" size={40} color="#FF1744" />
                </View>
                <Text style={styles.deleteStepTitle}>Why are you leaving?</Text>
                <Text style={styles.deleteStepSubtitle}>Please select at least one reason</Text>

                <View style={styles.reasonsList}>
                  {DELETE_REASONS.map((reason) => {
                    const isSelected = selectedReasons.includes(reason);
                    return (
                      <Pressable
                        key={reason}
                        onPress={() => toggleReason(reason)}
                        style={[styles.reasonItem, isSelected && styles.reasonItemSelected]}
                      >
                        <Ionicons
                          name={isSelected ? 'checkbox' : 'square-outline'}
                          size={22}
                          color={isSelected ? '#FF1744' : Colors.textMuted}
                        />
                        <Text style={[styles.reasonText, isSelected && styles.reasonTextSelected]}>{reason}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setDeleteStep(2);
                  }}
                  disabled={selectedReasons.length === 0}
                  style={({ pressed }) => [
                    styles.deleteContinueButton,
                    selectedReasons.length === 0 && styles.deleteContinueButtonDisabled,
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={styles.deleteContinueText}>Continue</Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </Pressable>
              </View>
            )}

            {deleteStep === 2 && (
              <View>
                <View style={styles.deleteStepIconWrap}>
                  <Ionicons name="wallet-outline" size={40} color="#FF1744" />
                </View>
                <Text style={styles.deleteStepTitle}>Wallet Balance Warning</Text>

                <View style={styles.walletWarningCard}>
                  <Text style={styles.walletLabel}>Your wallet balance</Text>
                  <Text style={styles.walletAmount}>{'\u20B9'}{walletBalance}</Text>
                </View>

                {isEarner && earnings > 0 && (
                  <View style={[styles.walletWarningCard, { marginTop: 12 }]}>
                    <Text style={styles.walletLabel}>Your earnings</Text>
                    <Text style={styles.walletAmount}>{'\u20B9'}{earnings}</Text>
                  </View>
                )}

                <View style={styles.warningBox}>
                  <Ionicons name="warning-outline" size={20} color="#FFB74D" />
                  <Text style={styles.warningText}>
                    Your wallet balance of {'\u20B9'}{walletBalance} will be permanently forfeited after deletion. This cannot be recovered.
                  </Text>
                </View>

                {isEarner && earnings > 0 && (
                  <View style={[styles.warningBox, { marginTop: 8 }]}>
                    <Ionicons name="warning-outline" size={20} color="#FFB74D" />
                    <Text style={styles.warningText}>
                      Your earnings of {'\u20B9'}{earnings} will also be permanently lost.
                    </Text>
                  </View>
                )}

                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    setDeleteStep(3);
                  }}
                  style={({ pressed }) => [styles.deleteContinueButton, pressed && { opacity: 0.8 }]}
                >
                  <Text style={styles.deleteContinueText}>Continue</Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </Pressable>
              </View>
            )}

            {deleteStep === 3 && (
              <View>
                <View style={styles.deleteStepIconWrap}>
                  <Ionicons name="alert-circle-outline" size={48} color="#FF1744" />
                </View>
                <Text style={styles.deleteStepTitle}>Delete Account Permanently?</Text>
                <Text style={styles.deleteFinalWarning}>
                  This will permanently delete your account, profile, wallet, and all call history. This action cannot be undone.
                </Text>

                <View style={styles.deleteFinalButtons}>
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      closeDeleteModal();
                    }}
                    style={({ pressed }) => [styles.deleteCancelButton, pressed && { opacity: 0.8 }]}
                  >
                    <Text style={styles.deleteCancelText}>Cancel</Text>
                  </Pressable>

                  <Pressable
                    onPress={handleConfirmDelete}
                    style={({ pressed }) => [styles.deleteConfirmButton, pressed && { opacity: 0.8 }]}
                  >
                    <Ionicons name="trash-outline" size={18} color="#fff" />
                    <Text style={styles.deleteConfirmText}>Delete My Account</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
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
  cameraOverlay: { position: 'absolute', bottom: 2, right: 2, width: 30, height: 30, borderRadius: 15, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: Colors.background },
  name: { fontFamily: 'Inter_700Bold', fontSize: 22, color: Colors.text, marginTop: 14 },
  nameInput: { fontFamily: 'Inter_600SemiBold', fontSize: 20, color: Colors.text, marginTop: 14, textAlign: 'center', backgroundColor: Colors.inputBackground, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, minWidth: 200, borderWidth: 1, borderColor: Colors.border },
  tagRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  tagText: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  bio: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, marginTop: 12, textAlign: 'center', lineHeight: 20, paddingHorizontal: 20 },
  bioPlaceholder: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textMuted, marginTop: 12, fontStyle: 'italic' as const },
  bioInput: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.text, marginTop: 12, textAlign: 'center', backgroundColor: Colors.inputBackground, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, minWidth: 260, minHeight: 60, borderWidth: 1, borderColor: Colors.border },
  statsRow: { flexDirection: 'row', justifyContent: 'center', paddingHorizontal: 20, gap: 12, marginBottom: 20 },
  statItem: { flex: 1, alignItems: 'center', gap: 4, backgroundColor: Colors.card, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 12, borderWidth: 1, borderColor: Colors.border },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textSecondary },
  statValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.text },
  verifyBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, backgroundColor: 'rgba(255,183,77,0.08)', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: 'rgba(255,183,77,0.2)', marginBottom: 20 },
  verifyBannerInfo: { flex: 1 },
  verifyBannerTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: '#FFB74D' },
  verifyBannerDesc: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  menuSection: { marginHorizontal: 16, backgroundColor: Colors.card, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', marginBottom: 24 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  menuItemPressed: { backgroundColor: Colors.cardLight },
  menuLabel: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.text, flex: 1, marginLeft: 12 },
  dangerSection: { marginHorizontal: 16, gap: 12, marginBottom: 24 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, backgroundColor: 'rgba(255,82,82,0.08)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,82,82,0.2)' },
  logoutText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.error },
  deleteButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, backgroundColor: 'rgba(255,23,68,0.06)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,23,68,0.15)' },
  deleteText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: '#FF1744' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.backgroundLight, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '70%' as any, paddingBottom: 34 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  modalTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 17, color: Colors.text },
  modalAvatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 16, justifyContent: 'center' },
  avatarItem: { width: 64, height: 64, borderRadius: 32, overflow: 'hidden', borderWidth: 3, borderColor: 'transparent', backgroundColor: Colors.card },
  avatarItemSelected: { borderColor: Colors.primary },
  avatarImage: { width: '100%', height: '100%' },
  modalGalleryButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.card, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, paddingVertical: 14, marginHorizontal: 16, marginTop: 8 },
  modalGalleryText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.primaryLight },

  deleteModalContainer: { flex: 1, backgroundColor: '#0F0F1A' },
  deleteModalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 12 },
  deleteModalStepIndicator: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.textSecondary },
  deleteProgressBar: { height: 3, backgroundColor: Colors.border, marginHorizontal: 20, borderRadius: 2 },
  deleteProgressFill: { height: '100%', backgroundColor: '#FF1744', borderRadius: 2 },
  deleteModalBody: { flex: 1 },
  deleteModalBodyContent: { padding: 24, paddingBottom: 48 },
  deleteStepIconWrap: { alignItems: 'center', marginTop: 24, marginBottom: 20 },
  deleteStepTitle: { fontFamily: 'Inter_700Bold', fontSize: 22, color: Colors.text, textAlign: 'center', marginBottom: 8 },
  deleteStepSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginBottom: 24 },
  reasonsList: { gap: 10, marginBottom: 32 },
  reasonItem: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.card, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: Colors.border },
  reasonItemSelected: { borderColor: '#FF1744', backgroundColor: 'rgba(255,23,68,0.08)' },
  reasonText: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.text, flex: 1 },
  reasonTextSelected: { color: '#FF1744' },
  deleteContinueButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FF1744', borderRadius: 14, paddingVertical: 16 },
  deleteContinueButtonDisabled: { opacity: 0.35 },
  deleteContinueText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: '#fff' },
  walletWarningCard: { backgroundColor: Colors.card, borderRadius: 14, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  walletLabel: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textSecondary, marginBottom: 6 },
  walletAmount: { fontFamily: 'Inter_700Bold', fontSize: 32, color: Colors.text },
  warningBox: { flexDirection: 'row', gap: 10, backgroundColor: 'rgba(255,183,77,0.08)', borderRadius: 12, padding: 14, marginTop: 16, alignItems: 'flex-start', borderWidth: 1, borderColor: 'rgba(255,183,77,0.2)' },
  warningText: { fontFamily: 'Inter_400Regular', fontSize: 13, color: '#FFB74D', flex: 1, lineHeight: 19 },
  deleteFinalWarning: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 40, paddingHorizontal: 12 },
  deleteFinalButtons: { gap: 12 },
  deleteCancelButton: { alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.card, borderRadius: 14, paddingVertical: 16, borderWidth: 1, borderColor: Colors.border },
  deleteCancelText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: Colors.text },
  deleteConfirmButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FF1744', borderRadius: 14, paddingVertical: 16 },
  deleteConfirmText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: '#fff' },
});
