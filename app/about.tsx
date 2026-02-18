import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>About SoulConnect</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoSection}>
          <LinearGradient
            colors={[Colors.primary, Colors.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoGradient}
          >
            <Ionicons name="call" size={36} color="#fff" />
          </LinearGradient>
          <Text style={styles.appName}>SoulConnect</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>About This App</Text>
          <Text style={styles.cardText}>
            SoulConnect is an audio and video call connecting app designed to help 
            you discover new people and have meaningful conversations through 
            real-time calls. Our smart matching system connects users based on 
            gender, age compatibility, and location for the best experience.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Key Features</Text>
          <FeatureItem icon="shuffle-outline" text="Smart call matching based on preferences" />
          <FeatureItem icon="videocam-outline" text="Audio & Video calls with real-time connection" />
          <FeatureItem icon="wallet-outline" text="Wallet system for managing call credits" />
          <FeatureItem icon="cash-outline" text="Earn commissions by receiving calls" />
          <FeatureItem icon="flag-outline" text="Report & Block inappropriate users" />
          <FeatureItem icon="trash-outline" text="Full account deletion at any time" />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Data & Security</Text>
          <Text style={styles.cardText}>
            We take your privacy seriously. SoulConnect only collects data necessary 
            for the service to function. All communication is encrypted via HTTPS. 
            We never sell your data to third parties.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Permissions</Text>
          <Text style={styles.cardText}>
            SoulConnect requires only essential permissions:{'\n\n'}
            - Internet access: Required for calls and data sync{'\n'}
            - Microphone: Required for audio calls{'\n'}
            - Camera: Required for video calls{'\n'}
            - No access to contacts, location, or storage unless 
            you explicitly enable a feature that requires it.
          </Text>
        </View>

        <View style={styles.linksSection}>
          <Pressable onPress={() => router.push('/privacy')} style={({ pressed }) => [styles.linkItem, pressed && styles.linkPressed]}>
            <Ionicons name="document-text-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.linkText}>Privacy Policy</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
          </Pressable>
          <Pressable onPress={() => router.push('/terms')} style={({ pressed }) => [styles.linkItem, pressed && styles.linkPressed]}>
            <Ionicons name="reader-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.linkText}>Terms of Use</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
          </Pressable>
        </View>

        <Text style={styles.copyright}>
          {'\u00A9'} 2026 SoulConnect. All rights reserved.
        </Text>
      </ScrollView>
    </View>
  );
}

function FeatureItem({ icon, text }: { icon: any; text: string }) {
  return (
    <View style={styles.featureRow}>
      <Ionicons name={icon} size={18} color={Colors.primaryLight} />
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, paddingBottom: 12, backgroundColor: Colors.backgroundLight, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 17, color: Colors.text },
  content: { paddingHorizontal: 20, paddingTop: 24 },
  logoSection: { alignItems: 'center', marginBottom: 28 },
  logoGradient: { width: 72, height: 72, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  appName: { fontFamily: 'Inter_700Bold', fontSize: 24, color: Colors.text },
  version: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textMuted, marginTop: 4 },
  infoCard: { backgroundColor: Colors.card, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.border, marginBottom: 16 },
  cardTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: Colors.text, marginBottom: 10 },
  cardText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, lineHeight: 21 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  featureText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, flex: 1 },
  linksSection: { backgroundColor: Colors.card, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', marginBottom: 24 },
  linkItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  linkPressed: { backgroundColor: Colors.cardLight },
  linkText: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.text, flex: 1, marginLeft: 12 },
  copyright: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textMuted, textAlign: 'center' },
});
