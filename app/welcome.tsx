import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

const FEATURES = [
  { icon: 'chatbubbles-outline' as const, title: 'Real-time Chat', desc: 'Send and receive messages instantly with friends and new connections' },
  { icon: 'compass-outline' as const, title: 'Discover People', desc: 'Find and connect with new people who share your interests' },
  { icon: 'person-circle-outline' as const, title: 'Your Profile', desc: 'Customize your profile, set a bio, and express yourself' },
  { icon: 'shield-checkmark-outline' as const, title: 'Safe & Secure', desc: 'Your data is encrypted and your privacy is protected' },
];

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A1040', '#0F0F1A', '#0F0F1A']}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + webTopInset + 40, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoSection}>
          <LinearGradient
            colors={[Colors.primary, Colors.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoGradient}
          >
            <Ionicons name="chatbubbles" size={44} color="#fff" />
          </LinearGradient>
          <Text style={styles.appName}>SoulCall</Text>
          <Text style={styles.tagline}>Connect, Chat, and Build Meaningful Relationships</Text>
        </View>

        <Text style={styles.sectionTitle}>What SoulCall Does</Text>
        <Text style={styles.sectionDesc}>
          SoulCall is a social communication app that lets you discover new people, 
          chat in real-time, and manage your social connections securely. 
          All communication is private and encrypted.
        </Text>

        <View style={styles.featuresGrid}>
          {FEATURES.map((f, i) => (
            <View key={i} style={styles.featureCard}>
              <View style={styles.featureIconWrap}>
                <Ionicons name={f.icon} size={24} color={Colors.primary} />
              </View>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push('/signup');
          }}
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] }]}
          testID="welcome-signup"
        >
          <LinearGradient
            colors={[Colors.primary, Colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.btnGradient}
          >
            <Text style={styles.primaryBtnText}>Get Started</Text>
          </LinearGradient>
        </Pressable>

        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push('/login');
          }}
          style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.8 }]}
          testID="welcome-login"
        >
          <Text style={styles.secondaryBtnText}>I already have an account</Text>
        </Pressable>

        <View style={styles.legalRow}>
          <Pressable onPress={() => router.push('/privacy')} testID="welcome-privacy">
            <Text style={styles.legalLink}>Privacy Policy</Text>
          </Pressable>
          <Text style={styles.legalDot}> | </Text>
          <Pressable onPress={() => router.push('/terms')} testID="welcome-terms">
            <Text style={styles.legalLink}>Terms of Use</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: 24 },
  logoSection: { alignItems: 'center', marginBottom: 32 },
  logoGradient: { width: 84, height: 84, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  appName: { fontFamily: 'Inter_700Bold', fontSize: 32, color: Colors.text, marginBottom: 8 },
  tagline: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, paddingHorizontal: 16 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.text, marginBottom: 8 },
  sectionDesc: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, lineHeight: 21, marginBottom: 24 },
  featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 32 },
  featureCard: { width: '47%' as any, backgroundColor: Colors.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.border },
  featureIconWrap: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(108,92,231,0.12)', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  featureTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.text, marginBottom: 4 },
  featureDesc: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textSecondary, lineHeight: 17 },
  primaryBtn: { borderRadius: 14, overflow: 'hidden', marginBottom: 12 },
  btnGradient: { paddingVertical: 16, alignItems: 'center' },
  primaryBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: '#fff' },
  secondaryBtn: { paddingVertical: 14, alignItems: 'center', borderRadius: 14, borderWidth: 1, borderColor: Colors.border, marginBottom: 24 },
  secondaryBtnText: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.textSecondary },
  legalRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  legalLink: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.primaryLight, textDecorationLine: 'underline' },
  legalDot: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textMuted },
});
