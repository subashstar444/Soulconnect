import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Platform } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

const OTP_LENGTH = 4;
const RESEND_TIMER = 30;

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { loginWithPhone } = useAuth();
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState<string[]>(['', '', '', '']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  const otpRefs = useRef<(TextInput | null)[]>([]);
  const phoneRef = useRef<TextInput | null>(null);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  useEffect(() => {
    if (resendTimer > 0) {
      const interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [resendTimer]);

  const handleSendOtp = () => {
    if (phone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError('Please enter a valid Indian mobile number');
      return;
    }
    setError('');
    setOtpSent(true);
    setResendTimer(RESEND_TIMER);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 300);
  };

  const handleResendOtp = () => {
    if (resendTimer > 0) return;
    setOtp(['', '', '', '']);
    setResendTimer(RESEND_TIMER);
    setError('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 100);
  };

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) {
      value = value[value.length - 1];
    }
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    if (value && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
    }
  };

  const handleVerifyOtp = async () => {
    const otpValue = otp.join('');
    if (otpValue.length !== OTP_LENGTH) {
      setError('Please enter the complete OTP');
      return;
    }

    if (otpValue !== '1234') {
      setError('Invalid OTP. Please try again.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setError('');
    setIsSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const existingUser = await loginWithPhone('+91' + phone.trim());
    if (existingUser) {
      router.replace('/(tabs)');
    } else {
      router.replace({ pathname: '/signup', params: { phone: '+91' + phone.trim() } });
    }
    setIsSubmitting(false);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A1040', '#0F0F1A', '#0F0F1A']}
        style={StyleSheet.absoluteFill}
      />
      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + webTopInset + 60, paddingBottom: insets.bottom + 40 },
        ]}
        bottomOffset={20}
      >
        <Pressable onPress={() => router.back()} style={styles.backButton} testID="login-back">
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>

        <View style={styles.iconContainer}>
          <LinearGradient
            colors={[Colors.primary, Colors.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconGradient}
          >
            <Ionicons name="call" size={36} color="#fff" />
          </LinearGradient>
        </View>

        <Text style={styles.title}>{otpSent ? 'Verify OTP' : 'Welcome'}</Text>
        <Text style={styles.subtitle}>
          {otpSent
            ? `Enter the 4-digit code sent to +91 ${phone}`
            : 'Sign in with your Indian mobile number'}
        </Text>

        {error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={16} color={Colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {!otpSent ? (
          <>
            <Pressable style={styles.inputWrapper} onPress={() => phoneRef.current?.focus()}>
              <View style={styles.countryCode}>
                <Text style={styles.countryCodeText}>+91</Text>
              </View>
              <View style={styles.inputDivider} />
              <TextInput
                ref={phoneRef}
                style={styles.input}
                placeholder="10-digit mobile number"
                placeholderTextColor={Colors.textMuted}
                value={phone}
                onChangeText={(text) => setPhone(text.replace(/[^0-9]/g, ''))}
                keyboardType="number-pad"
                maxLength={10}
                autoCorrect={false}
                testID="login-phone"
              />
            </Pressable>

            <Pressable
              onPress={handleSendOtp}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
              testID="login-send-otp"
            >
              <LinearGradient
                colors={[Colors.primary, Colors.primaryDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                <Text style={styles.primaryButtonText}>Send OTP</Text>
              </LinearGradient>
            </Pressable>
          </>
        ) : (
          <>
            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => { otpRefs.current[index] = ref; }}
                  style={[
                    styles.otpBox,
                    digit ? styles.otpBoxFilled : null,
                  ]}
                  value={digit}
                  onChangeText={(value) => handleOtpChange(value, index)}
                  onKeyPress={({ nativeEvent }) => handleOtpKeyPress(nativeEvent.key, index)}
                  keyboardType="numeric"
                  maxLength={1}
                  selectTextOnFocus
                  testID={`login-otp-${index}`}
                />
              ))}
            </View>

            <Pressable
              onPress={handleVerifyOtp}
              disabled={isSubmitting}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed, isSubmitting && styles.buttonDisabled]}
              testID="login-submit"
            >
              <LinearGradient
                colors={[Colors.primary, Colors.primaryDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                <Text style={styles.primaryButtonText}>{isSubmitting ? 'Verifying...' : 'Verify OTP'}</Text>
              </LinearGradient>
            </Pressable>

            <View style={styles.resendRow}>
              {resendTimer > 0 ? (
                <Text style={styles.resendTimerText}>Resend OTP in {resendTimer}s</Text>
              ) : (
                <Pressable onPress={handleResendOtp} testID="login-resend-otp">
                  <Text style={styles.resendButtonText}>Resend OTP</Text>
                </Pressable>
              )}
            </View>

            <Pressable
              onPress={() => {
                setOtpSent(false);
                setOtp(['', '', '', '']);
                setError('');
              }}
              style={styles.changePhoneBtn}
              testID="login-change-phone"
            >
              <Ionicons name="create-outline" size={16} color={Colors.primaryLight} />
              <Text style={styles.changePhoneText}>Change Phone Number</Text>
            </Pressable>
          </>
        )}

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
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.textSecondary, textAlign: 'center', marginBottom: 32 },
  errorContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,82,82,0.1)', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, marginBottom: 16 },
  errorText: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.error, flex: 1 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.inputBackground, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, marginBottom: 14, paddingHorizontal: 14, minHeight: 54 },
  inputIcon: { marginRight: 10 },
  countryCode: { paddingHorizontal: 12, paddingVertical: 4, backgroundColor: 'rgba(108,92,231,0.15)', borderRadius: 8, marginRight: 8 },
  countryCodeText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.primaryLight },
  inputDivider: { width: 1, height: 24, backgroundColor: Colors.border, marginRight: 10 },
  input: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.text, paddingVertical: 14 },
  otpContainer: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginBottom: 24 },
  otpBox: {
    width: 56,
    height: 60,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.inputBackground,
    textAlign: 'center',
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  otpBoxFilled: { borderColor: Colors.primary },
  primaryButton: { borderRadius: 14, overflow: 'hidden', marginTop: 8, marginBottom: 20 },
  buttonGradient: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  buttonPressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  buttonDisabled: { opacity: 0.6 },
  primaryButtonText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: '#fff' },
  resendRow: { alignItems: 'center', marginBottom: 16 },
  resendTimerText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textMuted },
  resendButtonText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.primary },
  changePhoneBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8, marginBottom: 24 },
  changePhoneText: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.primaryLight },
  legalRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  legalLink: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.primaryLight, textDecorationLine: 'underline' },
  legalDot: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.textMuted },
});
