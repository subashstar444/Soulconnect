import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    content: 'By creating an account or using SoulConnect, you agree to be bound by these Terms of Use. If you do not agree to these terms, please do not use the app.',
  },
  {
    title: '2. Eligibility',
    content: 'You must be at least 13 years old to use SoulConnect. By using the app, you represent that you meet this age requirement.',
  },
  {
    title: '3. Account Responsibilities',
    content: 'You are responsible for:\n\n- Maintaining the security of your account credentials\n- All activities that occur under your account\n- Providing accurate profile information\n- Keeping your account information up to date',
  },
  {
    title: '4. Acceptable Use',
    content: 'You agree NOT to:\n\n- Send spam, harassment, threats, or abusive messages\n- Impersonate another person or entity\n- Share illegal, harmful, or offensive content\n- Attempt to hack, disrupt, or compromise the service\n- Use automated tools or bots to interact with the service\n- Collect other users\' data without consent\n- Use the service for any illegal purpose',
  },
  {
    title: '5. Content Guidelines',
    content: 'All content you share through SoulConnect must comply with these guidelines:\n\n- No hate speech, discrimination, or harassment\n- No sexually explicit content involving minors\n- No promotion of violence, self-harm, or illegal activities\n- No spam or misleading content\n- Respect intellectual property rights of others',
  },
  {
    title: '6. Reporting & Blocking',
    content: 'You can report users who violate these terms using the report feature. You can also block users to prevent further contact. We review all reports and take appropriate action, including account suspension or termination.',
  },
  {
    title: '7. Account Termination',
    content: 'We reserve the right to suspend or terminate accounts that violate these Terms of Use. You may delete your account at any time through the Profile settings. Upon deletion, your data will be permanently removed.',
  },
  {
    title: '8. Subscriptions & Payments',
    content: 'If SoulConnect offers premium features:\n\n- Payments are processed through Google Play Billing\n- Subscription terms are clearly displayed before purchase\n- You can cancel subscriptions at any time through Google Play\n- No alternative payment methods are offered for digital content',
  },
  {
    title: '9. Intellectual Property',
    content: 'SoulConnect and its original content, features, and functionality are owned by the app developers. You retain ownership of content you create, but grant us a license to display and transmit it through the service.',
  },
  {
    title: '10. Limitation of Liability',
    content: 'SoulConnect is provided "as is" without warranties. We are not liable for any indirect, incidental, or consequential damages arising from your use of the service.',
  },
  {
    title: '11. Changes to Terms',
    content: 'We may modify these Terms at any time. Continued use of SoulConnect after changes constitutes acceptance of the new terms. Significant changes will be notified within the app.',
  },
  {
    title: '12. Contact',
    content: 'For questions about these Terms of Use, contact us through the app\'s Help & Support section.',
  },
];

export default function TermsScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Terms of Use</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lastUpdated}>Last updated: February 2026</Text>

        <Text style={styles.intro}>
          These Terms of Use govern your use of the SoulConnect application. 
          Please read them carefully before using the service.
        </Text>

        {SECTIONS.map((section, idx) => (
          <View key={idx} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionContent}>{section.content}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, paddingBottom: 12, backgroundColor: Colors.backgroundLight, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 17, color: Colors.text },
  content: { paddingHorizontal: 20, paddingTop: 20 },
  lastUpdated: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textMuted, marginBottom: 16 },
  intro: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, lineHeight: 21, marginBottom: 24 },
  section: { marginBottom: 24 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: Colors.text, marginBottom: 8 },
  sectionContent: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary, lineHeight: 21 },
});
