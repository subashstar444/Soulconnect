import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, FlatList, TextInput, Pressable, StyleSheet, Platform, Keyboard } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useChat, Message, ChatUser } from '@/contexts/ChatContext';
import { useAuth } from '@/contexts/AuthContext';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

function formatMessageTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function MessageBubble({ message, isOwn, showAvatar, otherUser }: {
  message: Message;
  isOwn: boolean;
  showAvatar: boolean;
  otherUser?: ChatUser;
}) {
  return (
    <View style={[styles.messageRow, isOwn && styles.messageRowOwn]}>
      {!isOwn && showAvatar && otherUser ? (
        <Image source={{ uri: otherUser.avatar }} style={styles.messageAvatar} />
      ) : !isOwn ? (
        <View style={styles.messageAvatarPlaceholder} />
      ) : null}
      <View style={[styles.messageBubble, isOwn ? styles.messageBubbleOwn : styles.messageBubbleOther]}>
        <Text style={[styles.messageText, isOwn && styles.messageTextOwn]}>{message.text}</Text>
        <Text style={[styles.messageTime, isOwn && styles.messageTimeOwn]}>{formatMessageTime(message.timestamp)}</Text>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { chats, getMessages, sendMessage, markAsRead } = useChat();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const pollRef = useRef<ReturnType<typeof setInterval>>();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const chat = chats.find(c => c.id === id);
  const otherUser = chat?.participants.find(p => p.id !== user?.id);

  const loadMessages = useCallback(async () => {
    if (!id) return;
    const msgs = await getMessages(id);
    setMessages(msgs);
  }, [id, getMessages]);

  useEffect(() => {
    loadMessages();
    if (id) markAsRead(id);

    pollRef.current = setInterval(loadMessages, 1000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [id, loadMessages, markAsRead]);

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || !id || !user || isSending) return;

    setIsSending(true);
    setInputText('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    await sendMessage(id, user.id, text);
    await loadMessages();
    setIsSending(false);
    inputRef.current?.focus();
  };

  const renderMessage = useCallback(({ item, index }: { item: Message; index: number }) => {
    const isOwn = item.senderId === user?.id;
    const reversedMessages = [...messages].reverse();
    const actualIndex = reversedMessages.findIndex(m => m.id === item.id);
    const prevMsg = actualIndex > 0 ? reversedMessages[actualIndex - 1] : null;
    const showAvatar = !isOwn && (!prevMsg || prevMsg.senderId !== item.senderId);

    return <MessageBubble message={item} isOwn={isOwn} showAvatar={showAvatar} otherUser={otherUser} />;
  }, [user?.id, messages, otherUser]);

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding" keyboardVerticalOffset={0}>
      <View style={[styles.chatHeader, { paddingTop: insets.top + webTopInset + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </Pressable>
        {otherUser && (
          <Pressable style={styles.chatHeaderInfo}>
            <Image source={{ uri: otherUser.avatar }} style={styles.headerAvatar} />
            <View>
              <Text style={styles.headerName}>{otherUser.displayName}</Text>
              <Text style={styles.headerStatus}>
                {otherUser.isOnline ? 'Online' : 'Last seen recently'}
              </Text>
            </View>
          </Pressable>
        )}
        <View style={styles.headerRight}>
          <Pressable style={styles.headerIconBtn}>
            <Ionicons name="call-outline" size={22} color={Colors.primary} />
          </Pressable>
          <Pressable style={styles.headerIconBtn}>
            <Ionicons name="videocam-outline" size={22} color={Colors.primary} />
          </Pressable>
        </View>
      </View>

      <FlatList
        data={[...messages].reverse()}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        inverted
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.emptyChat}>
            <Text style={styles.emptyChatText}>
              Say hello to {otherUser?.displayName ?? 'your new friend'}!
            </Text>
          </View>
        }
      />

      <View style={[styles.inputContainer, { paddingBottom: Math.max(insets.bottom, Platform.OS === 'web' ? 34 : 8) }]}>
        <View style={styles.inputRow}>
          <Pressable style={styles.attachBtn}>
            <Ionicons name="add-circle-outline" size={26} color={Colors.textMuted} />
          </Pressable>
          <TextInput
            ref={inputRef}
            style={styles.textInput}
            placeholder="Type a message..."
            placeholderTextColor={Colors.textMuted}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
            testID="chat-input"
          />
          <Pressable
            onPress={handleSend}
            disabled={!inputText.trim() || isSending}
            style={({ pressed }) => [
              styles.sendBtn,
              (!inputText.trim() || isSending) && styles.sendBtnDisabled,
              pressed && { opacity: 0.8 },
            ]}
            testID="send-button"
          >
            <Ionicons name="send" size={20} color={inputText.trim() ? '#fff' : Colors.textMuted} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  chatHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 12, backgroundColor: Colors.backgroundLight, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  chatHeaderInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerAvatar: { width: 36, height: 36, borderRadius: 18 },
  headerName: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: Colors.text },
  headerStatus: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.textSecondary },
  headerRight: { flexDirection: 'row', gap: 4 },
  headerIconBtn: { width: 38, height: 38, justifyContent: 'center', alignItems: 'center' },
  messagesList: { paddingHorizontal: 12, paddingVertical: 8 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 4, maxWidth: '85%' as any },
  messageRowOwn: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  messageAvatar: { width: 28, height: 28, borderRadius: 14, marginRight: 6, marginBottom: 2 },
  messageAvatarPlaceholder: { width: 28, marginRight: 6 },
  messageBubble: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, maxWidth: '100%' as any },
  messageBubbleOwn: { backgroundColor: Colors.messageSent, borderBottomRightRadius: 4 },
  messageBubbleOther: { backgroundColor: Colors.messageReceived, borderBottomLeftRadius: 4 },
  messageText: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.text, lineHeight: 20 },
  messageTextOwn: { color: '#fff' },
  messageTime: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.textMuted, marginTop: 4, alignSelf: 'flex-end' },
  messageTimeOwn: { color: 'rgba(255,255,255,0.6)' },
  inputContainer: { backgroundColor: Colors.backgroundLight, borderTopWidth: 0.5, borderTopColor: Colors.border, paddingTop: 8, paddingHorizontal: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  attachBtn: { width: 38, height: 38, justifyContent: 'center', alignItems: 'center' },
  textInput: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.text, backgroundColor: Colors.inputBackground, borderRadius: 20, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10, maxHeight: 100, borderWidth: 1, borderColor: Colors.border },
  sendBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  sendBtnDisabled: { backgroundColor: Colors.surface },
  emptyChat: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60, transform: [{ scaleY: -1 }] },
  emptyChatText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textMuted, textAlign: 'center' },
});
