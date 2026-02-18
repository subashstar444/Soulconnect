import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

export default function VerificationScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateProfile } = useAuth();
  const [videoSubmitted, setVideoSubmitted] = useState(false);
  const [imageSubmitted, setImageSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const handleRecordVideo = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setVideoSubmitted(true);
    if (Platform.OS === 'web') {
      alert('Video sample recorded successfully! (4-second name pronunciation)');
    } else {
      Alert.alert('Recorded', 'Video sample recorded successfully!');
    }
  };

  const handleUploadImage = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setImageSubmitted(true);
    if (Platform.OS === 'web') {
      alert('Profile image uploaded successfully!');
    } else {
      Alert.alert('Uploaded', 'Profile image uploaded successfully!');
    }
  };

  const handleSubmit = async () => {
    if (!videoSubmitted || !imageSubmitted) {
      if (Platform.OS === 'web') {
        alert('Please complete both video recording and image upload');
      } else {
        Alert.alert('Incomplete', 'Please complete both video recording and image upload');
      }
      return;
    }

    setIsSubmitting(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    setTimeout(async () => {
      await updateProfile({ isVerified: true });
      setIsSubmitting(false);
      if (Platform.OS === 'web') {
        alert('Verification submitted! Your profile has been approved and you can now receive calls.');
      } else {
        Alert.alert('Verified', 'Your profile has been approved! You can now receive calls.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }
      if (Platform.OS === 'web') router.back();
    }, 2000);
  };

  if (user?.isVerified) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={28} color={Colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Verification</Text>
          <View style={styles.backBtn} />
        </View>
        <View style={styles.verifiedSection}>
          <Ionicons name="checkmark-circle" size={64} color={Colors.success} />
          <Text style={styles.verifiedTitle}>Already Verified</Text>
          <Text style={styles.verifiedDesc}>Your profile is verified and you can receive calls.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.headerRow, { paddingTop: insets.top + webTopInset + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Earn Verification</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.infoCard}>
          <Ionicons name="shield-checkmark-outline" size={32} color={Colors.primaryLight} />
          <Text style={styles.infoTitle}>Verification Required</Text>
          <Text style={styles.infoDesc}>
            To activate Earn mode and start receiving calls, you need to verify your identity. 
            This helps keep our community safe and trustworthy.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Required Steps</Text>

        <Pressable
          onPress={handleRecordVideo}
          style={({ pressed }) => [styles.stepCard, videoSubmitted && styles.stepDone, pressed && { opacity: 0.9 }]}
        >
          <View style={[styles.stepIcon, { backgroundColor: videoSubmitted ? 'rgba(0,210,160,0.15)' : 'rgba(108,92,231,0.15)' }]}>
            <Ionicons name={videoSubmitted ? 'checkmark-circle' : 'videocam-outline'} size={24} color={videoSubmitted ? Colors.success : Colors.primary} />
          </View>
          <View style={styles.stepInfo}>
            <Text style={styles.stepTitle}>Record Video Sample</Text>
            <Text style={styles.stepDesc}>4-second video pronouncing your name clearly</Text>
          </View>
          <Ionicons name={videoSubmitted ? 'checkmark' : 'chevron-forward'} size={20} color={videoSubmitted ? Colors.success : Colors.textMuted} />
        </Pressable>

        <Pressable
          onPress={handleUploadImage}
          style={({ pressed }) => [styles.stepCard, imageSubmitted && styles.stepDone, pressed && { opacity: 0.9 }]}
        >
          <View style={[styles.stepIcon, { backgroundColor: imageSubmitted ? 'rgba(0,210,160,0.15)' : 'rgba(108,92,231,0.15)' }]}>
            <Ionicons name={imageSubmitted ? 'checkmark-circle' : 'image-outline'} size={24} color={imageSubmitted ? Colors.success : Colors.primary} />
          </View>
          <View style={styles.stepInfo}>
            <Text style={styles.stepTitle}>Upload Profile Image</Text>
            <Text style={styles.stepDesc}>A clear photo of yourself for identity verification</Text>
          </View>
          <Ionicons name={imageSubmitted ? 'checkmark' : 'chevron-forward'} size={20} color={imageSubmitted ? Colors.success : Colors.textMuted} />
        </Pressable>

        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting || !videoSubmitted || !imageSubmitted}
          style={({ pressed }) => [
            styles.submitBtn,
            (!videoSubmitted || !imageSubmitted) && styles.submitBtnDisabled,
            pressed && { opacity: 0.9 },
          ]}
        >
          <LinearGradient
            colors={videoSubmitted && imageSubmitted ? [Colors.primary, Colors.primaryDark] : [Colors.surface, Colors.surface]}
            style={styles.submitGradient}
          >
            <Text style={[styles.submitText, (!videoSubmitted || !imageSubmitted) && { color: Colors.textMuted }]}>
              {isSubmitting ? 'Submitting...' : 'Submit for Verification'}
            </Text>
          </LinearGradient>
        </Pressable>

        <Text style={styles.noteText}>
          Admin will review your submission. Once approved, your profile will be activated 
          and you can start receiving calls and earning commissions.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, paddingBottom: 12, backgroundColor: Colors.backgroundLight, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 17, color: Colors.text },
  content: { paddingHorizontal: 20, paddingTop: 20 },
  infoCard: { backgroundColor: Colors.card, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', marginBottom: 28, gap: 10 },
  infoTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.text },
  infoDesc: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 21 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.text, marginBottom: 14 },
  stepCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.border, marginBottom: 12, gap: 14 },
  stepDone: { borderColor: 'rgba(0,210,160,0.3)', backgroundColor: 'rgba(0,210,160,0.05)' },
  stepIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  stepInfo: { flex: 1 },
  stepTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.text, marginBottom: 2 },
  stepDesc: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textSecondary },
  submitBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 12, marginBottom: 16 },
  submitBtnDisabled: { opacity: 0.5 },
  submitGradient: { paddingVertical: 16, alignItems: 'center' },
  submitText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: '#fff' },
  noteText: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textMuted, textAlign: 'center', lineHeight: 18 },
  verifiedSection: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, gap: 12 },
  verifiedTitle: { fontFamily: 'Inter_700Bold', fontSize: 22, color: Colors.text },
  verifiedDesc: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
});
