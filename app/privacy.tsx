import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';

const SECTIONS = [
  {
    title: 'Information We Collect',
    content: 'SoulConnect collects only the information necessary to provide our communication service:\n\n- Account information: Name, phone number, date of birth, and gender you provide during registration.\n- Call data: Call logs and duration are stored to enable service features and earnings tracking.\n- Usage data: Basic app usage analytics (non-personal) to improve service quality.\n\nWe do not collect contacts, location, photos, or any device sensor data unless you explicitly grant permission for a specific feature.',
  },
  {
    title: 'How We Use Your Data',
    content: 'Your data is used exclusively for:\n\n- Providing and maintaining the call matching service\n- Displaying your profile to other users\n- Matching you with compatible users based on preferences\n- Processing wallet transactions and earnings\n- Improving app performance and reliability\n\nWe never sell your personal data to third parties.',
  },
  {
    title: 'Data Storage & Security',
    content: 'All data is transmitted via HTTPS encryption. Your profile data and call records are stored securely on our servers. API keys and sensitive credentials are never exposed in the app or stored on your device beyond session tokens.',
  },
  {
    title: 'Data Sharing',
    content: 'We do not share your personal data with third parties except:\n\n- When required by law or legal process\n- To protect the safety of our users\n- With your explicit consent\n\nWe do not serve ads or share data with advertisers.',
  },
  {
    title: 'Your Rights',
    content: 'You have the right to:\n\n- Access your personal data\n- Correct inaccurate information\n- Delete your account and all associated data\n- Export your data\n\nTo exercise these rights, use the "Delete Account" option in your profile settings or contact our support team.',
  },
  {
    title: 'Account Deletion',
    content: 'You can delete your account at any time from the Profile > Delete Account option. When you delete your account:\n\n- Your profile information is permanently removed\n- Your call history is deleted\n- Your wallet balance and earnings records are removed\n- Your phone number becomes available for new registrations\n\nThis action is irreversible.',
  },
  {
    title: 'Children\'s Privacy',
    content: 'SoulConnect is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13.',
  },
  {
    title: 'Changes to This Policy',
    content: 'We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy in the app. Changes are effective immediately upon posting.',
  },
  {
    title: 'Contact Us',
    content: 'If you have questions about this Privacy Policy or our data practices, please contact us through the app\'s Help & Support section.',
  },
];

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lastUpdated}>Last updated: February 2026</Text>

        <Text style={styles.intro}>
          SoulConnect ("we", "our", or "us") is committed to protecting your privacy. 
          This Privacy Policy explains how we collect, use, and safeguard your information 
          when you use our mobile application.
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
