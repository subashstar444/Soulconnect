import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Platform, Alert, Modal, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/contexts/AuthContext';
import { useConnect } from '@/contexts/ConnectContext';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

const PACKAGES = [
  { id: 'p1', amount: 30, label: 'Starter' },
  { id: 'p2', amount: 100, label: 'Basic' },
  { id: 'p3', amount: 300, label: 'Popular', badge: 'Best Value' },
  { id: 'p4', amount: 500, label: 'Premium' },
  { id: 'p5', amount: 1000, label: 'Gold' },
  { id: 'p6', amount: 3000, label: 'Platinum' },
  { id: 'p7', amount: 5000, label: 'Diamond' },
  { id: 'p8', amount: 10000, label: 'Elite' },
  { id: 'p9', amount: 30000, label: 'Ultimate' },
];

export default function WalletScreen() {
  const insets = useSafeAreaInsets();
  const { user, addBalance } = useAuth();
  const { callHistory } = useConnect();
  const [showPackages, setShowPackages] = useState(false);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const isEarner = user?.role === 'earn';

  const userCalls = callHistory.filter(c =>
    c.callerId === user?.id || c.receiverId === user?.id
  ).filter(c => c.status === 'completed');

  const totalSpent = userCalls.reduce((sum, c) => sum + c.cost, 0);
  const totalEarned = userCalls.reduce((sum, c) => sum + c.earning, 0);

  const handleBuyPackage = (amount: number) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowPackages(false);
    addBalance(amount);
    if (Platform.OS === 'web') {
      alert(`\u20B9${amount} added to your wallet successfully!`);
    } else {
      Alert.alert('Success', `\u20B9${amount} added to your wallet!`);
    }
  };

  const handleWithdraw = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (Platform.OS === 'web') {
      alert('Withdrawal request submitted! Your earnings will be credited within a week after admin review.');
    } else {
      Alert.alert('Withdrawal Requested', 'Your earnings will be credited within a week after admin review.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + webTopInset, paddingBottom: Platform.OS === 'web' ? 84 + 34 : 120 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerSection}>
          <Text style={styles.headerTitle}>{isEarner ? 'Earnings' : 'Wallet'}</Text>
        </View>

        <LinearGradient
          colors={[Colors.primary, Colors.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          <Text style={styles.balanceLabel}>
            {isEarner ? 'Total Earnings' : 'Available Balance'}
          </Text>
          <Text style={styles.balanceAmount}>
            {'\u20B9'}{isEarner ? (user?.earnings ?? 0) : (user?.walletBalance ?? 0)}
          </Text>
          {isEarner ? (
            <Pressable onPress={handleWithdraw} style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.8 }]}>
              <Ionicons name="arrow-down-circle-outline" size={18} color="#fff" />
              <Text style={styles.actionBtnText}>Request Withdrawal</Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => setShowPackages(true)} style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.8 }]}>
              <Ionicons name="add-circle-outline" size={18} color="#fff" />
              <Text style={styles.actionBtnText}>Add Balance</Text>
            </Pressable>
          )}
        </LinearGradient>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="call-outline" size={22} color={Colors.success} />
            <Text style={styles.statValue}>{userCalls.length}</Text>
            <Text style={styles.statLabel}>Total Calls</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name={isEarner ? 'trending-up' : 'trending-down'} size={22} color={isEarner ? Colors.success : Colors.accent} />
            <Text style={styles.statValue}>{'\u20B9'}{isEarner ? totalEarned : totalSpent}</Text>
            <Text style={styles.statLabel}>{isEarner ? 'Earned' : 'Spent'}</Text>
          </View>
        </View>

        {!isEarner && (
          <View style={styles.ratesSection}>
            <Text style={styles.sectionTitle}>Call Rates</Text>
            <View style={styles.rateCard}>
              <View style={styles.rateRow}>
                <View style={[styles.rateIcon, { backgroundColor: 'rgba(0,210,160,0.15)' }]}>
                  <Ionicons name="call" size={18} color={Colors.success} />
                </View>
                <Text style={styles.rateLabel}>Audio Call</Text>
                <Text style={styles.ratePrice}>{'\u20B9'}4 / call</Text>
              </View>
              <View style={[styles.rateRow, { borderBottomWidth: 0 }]}>
                <View style={[styles.rateIcon, { backgroundColor: 'rgba(108,92,231,0.15)' }]}>
                  <Ionicons name="videocam" size={18} color={Colors.primary} />
                </View>
                <Text style={styles.rateLabel}>Video Call</Text>
                <Text style={styles.ratePrice}>{'\u20B9'}8 / call</Text>
              </View>
            </View>
          </View>
        )}

        {isEarner && (
          <View style={styles.ratesSection}>
            <Text style={styles.sectionTitle}>Commission Rates</Text>
            <View style={styles.rateCard}>
              <View style={styles.rateRow}>
                <View style={[styles.rateIcon, { backgroundColor: 'rgba(0,210,160,0.15)' }]}>
                  <Ionicons name="call" size={18} color={Colors.success} />
                </View>
                <Text style={styles.rateLabel}>Audio Call</Text>
                <Text style={[styles.ratePrice, { color: Colors.success }]}>{'\u20B9'}1 / call</Text>
              </View>
              <View style={[styles.rateRow, { borderBottomWidth: 0 }]}>
                <View style={[styles.rateIcon, { backgroundColor: 'rgba(108,92,231,0.15)' }]}>
                  <Ionicons name="videocam" size={18} color={Colors.primary} />
                </View>
                <Text style={styles.rateLabel}>Video Call</Text>
                <Text style={[styles.ratePrice, { color: Colors.success }]}>{'\u20B9'}2 / call</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <Modal visible={showPackages} transparent animationType="slide" onRequestClose={() => setShowPackages(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowPackages(false)}>
          <View style={[styles.packageSheet, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Recharge Packages</Text>
            <Text style={styles.sheetSubtitle}>Select a package to add balance</Text>
            <FlatList
              data={PACKAGES}
              keyExtractor={p => p.id}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => handleBuyPackage(item.amount)}
                  style={({ pressed }) => [styles.packageItem, pressed && { backgroundColor: Colors.cardLight }]}
                >
                  <View>
                    <Text style={styles.packageLabel}>{item.label}</Text>
                    {item.badge ? <Text style={styles.packageBadge}>{item.badge}</Text> : null}
                  </View>
                  <Text style={styles.packageAmount}>{'\u20B9'}{item.amount.toLocaleString()}</Text>
                </Pressable>
              )}
              showsVerticalScrollIndicator={false}
              style={{ maxHeight: 400 }}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerSection: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  headerTitle: { fontFamily: 'Inter_700Bold', fontSize: 28, color: Colors.text },
  balanceCard: { marginHorizontal: 16, borderRadius: 20, padding: 24, marginBottom: 20 },
  balanceLabel: { fontFamily: 'Inter_400Regular', fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  balanceAmount: { fontFamily: 'Inter_700Bold', fontSize: 40, color: '#fff', marginVertical: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, alignSelf: 'flex-start', marginTop: 4 },
  actionBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: '#fff' },
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: Colors.card, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', gap: 6 },
  statValue: { fontFamily: 'Inter_700Bold', fontSize: 20, color: Colors.text },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textSecondary },
  ratesSection: { paddingHorizontal: 16, marginBottom: 24 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.text, marginBottom: 12 },
  rateCard: { backgroundColor: Colors.card, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  rateRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  rateIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  rateLabel: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.text, flex: 1 },
  ratePrice: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.primaryLight },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  packageSheet: { backgroundColor: Colors.backgroundLight, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 12, paddingHorizontal: 20 },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginBottom: 16 },
  sheetTitle: { fontFamily: 'Inter_700Bold', fontSize: 20, color: Colors.text, marginBottom: 4 },
  sheetSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textSecondary, marginBottom: 16 },
  packageItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: Colors.border, backgroundColor: Colors.card, borderRadius: 12, marginBottom: 8 },
  packageLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: Colors.text },
  packageBadge: { fontFamily: 'Inter_500Medium', fontSize: 11, color: Colors.accent, marginTop: 2 },
  packageAmount: { fontFamily: 'Inter_700Bold', fontSize: 18, color: Colors.primaryLight },
});
