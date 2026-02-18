import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Platform, Modal, FlatList } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { useAuth, Gender, Role, Language } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import { MALE_AVATAR_OPTIONS, FEMALE_AVATAR_OPTIONS } from '@/constants/avatars';
import * as Haptics from 'expo-haptics';

const LANGUAGES: Language[] = ['Tamil', 'English', 'Hindi', 'Kannada', 'Malayalam', 'Telugu'];
const DAYS = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const YEARS = Array.from({ length: 63 }, (_, i) => (new Date().getFullYear() - 18 - i).toString());

type PickerType = 'day' | 'month' | 'year' | null;

function AvatarGridItem({ item, isSelected, onPress }: { item: { id: string; url: string }; isSelected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.avatarItem, isSelected && styles.avatarItemSelected]}>
      <Image source={{ uri: item.url }} style={styles.avatarImage} />
    </Pressable>
  );
}

export default function SignupScreen() {
  const insets = useSafeAreaInsets();
  const { signup } = useAuth();
  const { phone: phoneParam } = useLocalSearchParams<{ phone: string }>();
  const [name, setName] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [role, setRole] = useState<Role | ''>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [activePicker, setActivePicker] = useState<PickerType>(null);
  const [selectedAvatar, setSelectedAvatar] = useState(MALE_AVATAR_OPTIONS[0].url);
  const [galleryImage, setGalleryImage] = useState<string | null>(null);
  const [selectedLanguages, setSelectedLanguages] = useState<Language[]>([]);
  const [bio, setBio] = useState('');

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const avatarOptions = gender === 'female' ? FEMALE_AVATAR_OPTIONS : MALE_AVATAR_OPTIONS;

  useEffect(() => {
    if (gender === 'male') {
      setRole('explore');
    } else if (gender === 'female' && role === '') {
      setRole('');
    }
    setSelectedAvatar(gender === 'female' ? FEMALE_AVATAR_OPTIONS[0].url : MALE_AVATAR_OPTIONS[0].url);
  }, [gender]);

  const getPickerData = (): string[] => {
    if (activePicker === 'day') return DAYS;
    if (activePicker === 'month') return MONTHS;
    if (activePicker === 'year') return YEARS;
    return [];
  };

  const getPickerTitle = (): string => {
    if (activePicker === 'day') return 'Select Day';
    if (activePicker === 'month') return 'Select Month';
    if (activePicker === 'year') return 'Select Year';
    return '';
  };

  const handlePickerSelect = (value: string) => {
    if (activePicker === 'day') setDay(value);
    if (activePicker === 'month') setMonth(value);
    if (activePicker === 'year') setYear(value);
    setActivePicker(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const calculateAge = (dateOfBirth: string): number => {
    const today = new Date();
    const dob = new Date(dateOfBirth);
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  };

  const handleSelectAvatar = (url: string) => {
    setSelectedAvatar(url);
    setGalleryImage(null);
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
        setGalleryImage(result.assets[0].uri);
        setSelectedAvatar('');
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch {
      setError('Could not access gallery');
    }
  };

  const getActiveAvatar = (): string => {
    if (galleryImage) return galleryImage;
    return selectedAvatar || MALE_AVATAR_OPTIONS[0].url;
  };

  const handleSignup = async () => {
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!day || !month || !year) {
      setError('Please select your date of birth');
      return;
    }
    if (selectedLanguages.length === 0) {
      setError('Please select at least one language');
      return;
    }
    if (!gender) {
      setError('Please select your gender');
      return;
    }
    if (!role) {
      setError('Please select your role');
      return;
    }

    const monthIndex = MONTHS.indexOf(month) + 1;
    const dateOfBirth = `${year}-${monthIndex.toString().padStart(2, '0')}-${day.padStart(2, '0')}`;

    const age = calculateAge(dateOfBirth);
    if (age < 18) {
      setError('You must be 18 or older to use SoulConnect');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setError('');
    setIsSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const success = await signup({
      name: name.trim(),
      phone: phoneParam || '',
      dateOfBirth,
      gender: gender as Gender,
      role: role as Role,
      avatar: getActiveAvatar(),
      languages: selectedLanguages,
      bio: bio.trim(),
    });

    if (success) {
      router.replace('/(tabs)');
    } else {
      setError('Something went wrong. Please try again.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    setIsSubmitting(false);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A1040', '#0F0F1A', '#0F0F1A']}
        style={[StyleSheet.absoluteFill, { pointerEvents: 'none' } as any]}
      />
      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + webTopInset + 40, paddingBottom: insets.bottom + 40 },
        ]}
        bottomOffset={20}
      >
        <Pressable onPress={() => router.back()} style={styles.backButton} testID="signup-back">
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>

        <View style={styles.iconContainer}>
          <LinearGradient
            colors={[Colors.accent, Colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconGradient}
          >
            <Ionicons name="person-add" size={32} color="#fff" />
          </LinearGradient>
        </View>

        <Text style={styles.title}>Complete Profile</Text>
        <Text style={styles.subtitle}>Set up your SoulConnect profile</Text>

        {error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={16} color={Colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.phoneVerifiedRow}>
          <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
          <Text style={styles.phoneVerifiedText}>Phone verified: {phoneParam}</Text>
        </View>

        <Text style={styles.stepLabel}>Your Name</Text>

        <View style={styles.inputWrapper}>
          <Ionicons name="person-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            placeholderTextColor={Colors.textMuted}
            value={name}
            onChangeText={setName}
            testID="signup-name"
          />
        </View>

        <Text style={styles.stepLabel}>Date of Birth</Text>

        <View style={styles.dobRow}>
          <Pressable
            onPress={() => setActivePicker('day')}
            style={[styles.dobPicker, day ? styles.dobPickerSelected : null]}
            testID="signup-day"
          >
            <Text style={[styles.dobPickerText, !day && styles.dobPickerPlaceholder]}>
              {day || 'Day'}
            </Text>
            <Ionicons name="chevron-down" size={16} color={Colors.textMuted} />
          </Pressable>

          <Pressable
            onPress={() => setActivePicker('month')}
            style={[styles.dobPicker, styles.dobPickerWide, month ? styles.dobPickerSelected : null]}
            testID="signup-month"
          >
            <Text style={[styles.dobPickerText, !month && styles.dobPickerPlaceholder]}>
              {month || 'Month'}
            </Text>
            <Ionicons name="chevron-down" size={16} color={Colors.textMuted} />
          </Pressable>

          <Pressable
            onPress={() => setActivePicker('year')}
            style={[styles.dobPicker, year ? styles.dobPickerSelected : null]}
            testID="signup-year"
          >
            <Text style={[styles.dobPickerText, !year && styles.dobPickerPlaceholder]}>
              {year || 'Year'}
            </Text>
            <Ionicons name="chevron-down" size={16} color={Colors.textMuted} />
          </Pressable>
        </View>

        <Text style={styles.stepLabel}>Gender</Text>

        <View style={styles.toggleRow}>
          <Pressable
            onPress={() => { setGender('male'); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
            style={[styles.toggleBtn, gender === 'male' && styles.toggleBtnActive]}
            testID="signup-gender-male"
          >
            <Ionicons name="male" size={20} color={gender === 'male' ? '#fff' : Colors.textSecondary} />
            <Text style={[styles.toggleText, gender === 'male' && styles.toggleTextActive]}>Male</Text>
          </Pressable>

          <Pressable
            onPress={() => { setGender('female'); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
            style={[styles.toggleBtn, gender === 'female' && styles.toggleBtnActive]}
            testID="signup-gender-female"
          >
            <Ionicons name="female" size={20} color={gender === 'female' ? '#fff' : Colors.textSecondary} />
            <Text style={[styles.toggleText, gender === 'female' && styles.toggleTextActive]}>Female</Text>
          </Pressable>
        </View>

        {gender ? (
          <>
            <Text style={styles.stepLabel}>Role</Text>

            {gender === 'male' ? (
              <View style={styles.roleSection}>
                <View style={[styles.toggleBtn, styles.toggleBtnActive, styles.toggleBtnFull]}>
                  <Ionicons name="compass" size={20} color="#fff" />
                  <Text style={[styles.toggleText, styles.toggleTextActive]}>Explore</Text>
                </View>
                <Text style={styles.roleDesc}>
                  As an Explorer, you can discover and connect with other users through audio and video calls. Credits are used per call.
                </Text>
              </View>
            ) : (
              <View style={styles.roleSection}>
                <View style={styles.toggleRow}>
                  <Pressable
                    onPress={() => { setRole('explore'); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                    style={[styles.toggleBtn, role === 'explore' && styles.toggleBtnActive]}
                    testID="signup-role-explore"
                  >
                    <Ionicons name="compass" size={20} color={role === 'explore' ? '#fff' : Colors.textSecondary} />
                    <Text style={[styles.toggleText, role === 'explore' && styles.toggleTextActive]}>Explore</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => { setRole('earn'); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                    style={[styles.toggleBtn, role === 'earn' && styles.toggleBtnActive]}
                    testID="signup-role-earn"
                  >
                    <Ionicons name="cash" size={20} color={role === 'earn' ? '#fff' : Colors.textSecondary} />
                    <Text style={[styles.toggleText, role === 'earn' && styles.toggleTextActive]}>Earn</Text>
                  </Pressable>
                </View>

                {role === 'explore' ? (
                  <Text style={styles.roleDesc}>
                    As an Explorer, you can discover and connect with other users through audio and video calls. Credits are used per call.
                  </Text>
                ) : role === 'earn' ? (
                  <Text style={styles.roleDesc}>
                    As an Earner, you receive calls from explorers and earn commissions for each call. The longer the call, the more you earn.
                  </Text>
                ) : null}
              </View>
            )}
          </>
        ) : null}

        <Text style={styles.stepLabel}>Language Preference</Text>
        <Text style={styles.helperText}>Select languages you speak (at least one required)</Text>

        <View style={styles.languageGrid}>
          {LANGUAGES.map((lang) => {
            const isSelected = selectedLanguages.includes(lang);
            return (
              <Pressable
                key={lang}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedLanguages(prev =>
                    prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
                  );
                }}
                style={[styles.languageChip, isSelected && styles.languageChipSelected]}
              >
                <Text style={[styles.languageChipText, isSelected && styles.languageChipTextSelected]}>{lang}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.stepLabel}>Bio</Text>
        <TextInput
          style={styles.signupBioInput}
          placeholder="Write a short bio about yourself..."
          placeholderTextColor={Colors.textMuted}
          value={bio}
          onChangeText={setBio}
          multiline
          maxLength={150}
          testID="signup-bio"
        />
        <Text style={styles.charCount}>{bio.length}/150</Text>

        <Text style={styles.stepLabel}>Choose Avatar</Text>

        <View style={styles.avatarPreviewRow}>
          <View style={styles.avatarPreviewRing}>
            <Image source={{ uri: getActiveAvatar() }} style={styles.avatarPreviewImage} />
          </View>
          <Text style={styles.avatarPreviewHint}>Select an avatar below</Text>
        </View>

        <View style={styles.avatarGrid}>
          {avatarOptions.map((item) => (
            <AvatarGridItem
              key={item.id}
              item={item}
              isSelected={!galleryImage && selectedAvatar === item.url}
              onPress={() => handleSelectAvatar(item.url)}
            />
          ))}
        </View>

        <Pressable onPress={handlePickFromGallery} style={({ pressed }) => [styles.galleryButton, pressed && { opacity: 0.8 }]}>
          <Ionicons name="images-outline" size={20} color={Colors.primaryLight} />
          <Text style={styles.galleryButtonText}>Choose from Gallery</Text>
        </Pressable>

        <Pressable
          onPress={handleSignup}
          disabled={isSubmitting}
          style={({ pressed }) => [styles.signupButton, pressed && styles.buttonPressed, isSubmitting && styles.buttonDisabled]}
          testID="signup-submit"
        >
          <LinearGradient
            colors={[Colors.primary, Colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.signupButtonText}>{isSubmitting ? 'Creating...' : 'Create Account'}</Text>
          </LinearGradient>
        </Pressable>

        <View style={styles.legalRow}>
          <Pressable onPress={() => router.push('/privacy')}>
            <Text style={styles.legalLink}>Privacy Policy</Text>
          </Pressable>
          <Text style={styles.legalDot}> | </Text>
          <Pressable onPress={() => router.push('/terms')}>
            <Text style={styles.legalLink}>Terms of Use</Text>
          </Pressable>
        </View>
      </KeyboardAwareScrollViewCompat>

      <Modal
        visible={activePicker !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setActivePicker(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setActivePicker(null)}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{getPickerTitle()}</Text>
              <Pressable onPress={() => setActivePicker(null)} testID="picker-close">
                <Ionicons name="close" size={24} color={Colors.text} />
              </Pressable>
            </View>
            <FlatList
              data={getPickerData()}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => handlePickerSelect(item)}
                  style={({ pressed }) => [styles.pickerItem, pressed && styles.pickerItemPressed]}
                >
                  <Text style={styles.pickerItemText}>{item}</Text>
                </Pressable>
              )}
              style={styles.pickerList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollView: { flex: 1 },
  content: { paddingHorizontal: 28, minHeight: '100%' as any },
  backButton: { marginBottom: 20, width: 40, height: 40, justifyContent: 'center' },
  iconContainer: { alignItems: 'center', marginBottom: 32 },
  iconGradient: { width: 72, height: 72, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, color: Colors.text, textAlign: 'center', marginBottom: 8 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary, textAlign: 'center', marginBottom: 24 },
  phoneVerifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(0,210,160,0.1)', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, marginBottom: 20 },
  phoneVerifiedText: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.success },
  errorContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,82,82,0.1)', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, marginBottom: 16 },
  errorText: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.error, flex: 1 },
  stepLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.primaryLight, marginBottom: 12, marginTop: 8 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.inputBackground, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, marginBottom: 14, paddingHorizontal: 14, height: 54 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.text, height: '100%' as any },
  dobRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  dobPicker: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.inputBackground, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 12, height: 54 },
  dobPickerWide: { flex: 1.5 },
  dobPickerSelected: { borderColor: Colors.primaryLight },
  dobPickerText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.text },
  dobPickerPlaceholder: { color: Colors.textMuted },
  toggleRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  toggleBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.inputBackground, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, paddingVertical: 14 },
  toggleBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  toggleBtnFull: { flex: 0, paddingHorizontal: 32 },
  toggleText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.textSecondary },
  toggleTextActive: { color: '#fff' },
  roleSection: { marginBottom: 8 },
  roleDesc: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textMuted, lineHeight: 19, marginTop: 8, marginBottom: 8 },
  avatarPreviewRow: { alignItems: 'center', marginBottom: 16, gap: 8 },
  avatarPreviewRing: { width: 72, height: 72, borderRadius: 36, borderWidth: 3, borderColor: Colors.primary, overflow: 'hidden', backgroundColor: Colors.card },
  avatarPreviewImage: { width: '100%', height: '100%' },
  avatarPreviewHint: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textMuted },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14, justifyContent: 'center' },
  avatarItem: { width: 64, height: 64, borderRadius: 32, overflow: 'hidden', borderWidth: 3, borderColor: 'transparent', backgroundColor: Colors.card },
  avatarItemSelected: { borderColor: Colors.primary },
  avatarImage: { width: '100%', height: '100%' },
  galleryButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.card, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, paddingVertical: 14, marginBottom: 10 },
  galleryButtonText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.primaryLight },
  signupButton: { borderRadius: 14, overflow: 'hidden', marginTop: 16, marginBottom: 20 },
  buttonGradient: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  buttonPressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  buttonDisabled: { opacity: 0.6 },
  signupButtonText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: '#fff' },
  legalRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  legalLink: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.primaryLight, textDecorationLine: 'underline' },
  legalDot: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textMuted },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.backgroundLight, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '60%' as any },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  modalTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 17, color: Colors.text },
  pickerList: { paddingHorizontal: 8 },
  pickerItem: { paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  pickerItemPressed: { backgroundColor: Colors.card },
  pickerItemText: { fontFamily: 'Inter_400Regular', fontSize: 16, color: Colors.text },
  languageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  languageChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: Colors.inputBackground, borderWidth: 1, borderColor: Colors.border },
  languageChipSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  languageChipText: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.textSecondary },
  languageChipTextSelected: { color: '#fff' },
  helperText: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textMuted, marginBottom: 12 },
  signupBioInput: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.text, backgroundColor: Colors.inputBackground, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 16, paddingVertical: 12, minHeight: 80, textAlignVertical: 'top', marginBottom: 4 },
  charCount: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textMuted, textAlign: 'right', marginBottom: 14 },
});
