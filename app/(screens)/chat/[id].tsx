import React, { useState, useRef, useEffect } from "react";
import { View, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, SafeAreaView, Image, ActivityIndicator, Alert, Linking } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useMutation } from "convex/react";
import * as ImagePicker from "expo-image-picker";
import Animated, { FadeInUp, Layout } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { api } from "../../../convex/_generated/api";
import { MaterialIcons } from "@expo/vector-icons";
import { Text } from "../../../components/ui/Text";
import { colors, spacing, borderRadius } from "../../../lib/theme";
import { Id } from "../../../convex/_generated/dataModel";

export default function ChatScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const chatData = useQuery(api.chat.getMessages, {
    conversationId: id as Id<"conversations">
  }) as any;
  const sendMessage = useMutation(api.chat.sendMessage);
  const markMessagesRead = useMutation(api.chat.markMessagesRead);
  const setTyping = useMutation(api.chat.setTypingIndicator);
  const currentUser = useQuery(api.users.getCurrentUser);
  const generateUploadUrl = useMutation(api.storage.generateUploadUrl);

  const messages = chatData?.messages || [];
  const otherProfile = chatData?.otherProfile;
  const isTyping = chatData?.isTyping || false;

  useEffect(() => {
    if (id) {
      markMessagesRead({ conversationId: id as Id<"conversations"> });
    }
  }, [id, messages.length]);

  const handleTyping = () => {
    setTyping({ conversationId: id as Id<"conversations"> });
  };

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSending(true);
    try {
      await sendMessage({
        conversationId: id as Id<"conversations">,
        text: text.trim(),
      });
      setText("");
      // Scroll to bottom after sending
      setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 100);
    } catch (e) {
      console.error(e);
    } finally {
      setSending(false);
    }
  };

  const handleSendImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (result.canceled) return;

    setSending(true);
    try {
      const asset = result.assets[0];
      const uploadUrl = await generateUploadUrl();

      const response = await fetch(asset.uri);
      const blob = await response.blob();

      const uploadResult = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: blob,
      });

      const { storageId } = await uploadResult.json();

      await sendMessage({
        conversationId: id as Id<"conversations">,
        text: "",
        attachmentStorageId: storageId,
      });
    } catch (e) {
      console.error("Failed to send image:", e);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const renderMessage = ({ item }: { item: any }) => {
    const isMe = item.senderId === currentUser?._id;
    const isRead = item.isRead;
    const hasImage = !!item.attachmentStorageId;

    return (
      <Animated.View 
        entering={FadeInUp.springify().damping(18)} 
        layout={Layout.springify()} 
        style={[styles.messageWrapper, isMe ? styles.messageWrapperMe : styles.messageWrapperThem]}
      >
        <View style={[styles.messageBubble, isMe ? styles.messageMe : styles.messageThem]}>
          {hasImage && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: item.attachmentUrl || "https://via.placeholder.com/200" }} style={styles.messageImage} />
            </View>
          )}
          {item.text ? (
            <Text variant="bodyLarge" color={isMe ? "surface" : "onSurface"} style={{ lineHeight: 24 }}>
              {item.text}
            </Text>
          ) : null}
          <View style={styles.messageFooter}>
            <Text variant="bodySmall" style={[styles.timeText, { color: isMe ? "rgba(255,255,255,0.7)" : colors.outline }]}>
              {formatTime(item.createdAt)}
            </Text>
            {isMe && (
              <MaterialIcons
                name={isRead ? "done-all" : "done"}
                size={14}
                color={isRead ? "#a7ffeb" : "rgba(255,255,255,0.6)"}
                style={styles.readIcon}
              />
            )}
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
        </TouchableOpacity>
        
        <View style={styles.headerAvatar}>
          <MaterialIcons name="person" size={24} color={colors.primary} />
        </View>

        <View style={styles.headerInfo}>
          <Text variant="titleMedium" style={{ fontWeight: "bold" }}>{otherProfile?.fullName || "Chat"}</Text>
          {isTyping && (
            <Text variant="bodySmall" color="primary" style={{ fontWeight: "bold" }}>typing...</Text>
          )}
        </View>
        <TouchableOpacity 
          style={styles.callButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            Alert.alert(
              "Call " + (otherProfile?.fullName || "User"),
              "How would you like to call?",
              [
                { text: "Cancel", style: "cancel" },
                { 
                  text: "In-App Call (Free)", 
                  onPress: () => {
                    router.push({
                      pathname: "/(screens)/call/[id]",
                      params: {
                        id: otherProfile?._id || "unknown",
                        name: otherProfile?.fullName || "User",
                        avatar: otherProfile?.avatarUrl || ""
                      }
                    });
                  } 
                },
                { 
                  text: "Phone Dialer", 
                  onPress: () => {
                    if (otherProfile?.phone) {
                      Linking.openURL(`tel:${otherProfile.phone}`);
                    } else {
                      Alert.alert("No Phone Number", "This user hasn't provided a phone number.");
                    }
                  } 
                }
              ]
            );
          }}
        >
          <MaterialIcons name="call" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {messages.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyAvatar}>
            <MaterialIcons name="chat-bubble" size={48} color={colors.primaryContainer} />
          </View>
          <Text variant="titleMedium" color="onSurface" style={styles.emptyTitle}>
            Say Hello!
          </Text>
          <Text variant="bodyMedium" color="outline" style={styles.emptyText}>
            Start the conversation by sending a message.
          </Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={[...messages].reverse()} // Reverse for inverted FlatList
          inverted
          keyExtractor={(item) => item._id}
          renderItem={renderMessage}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {sending && (
        <View style={styles.sendingIndicator}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text variant="bodySmall" color="outline" style={{ marginLeft: spacing.xs, fontWeight: "bold" }}>Sending...</Text>
        </View>
      )}

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.composerContainer}>
          <TouchableOpacity style={styles.attachButton} onPress={handleSendImage} activeOpacity={0.8}>
            <MaterialIcons name="add-a-photo" size={24} color={colors.onSurfaceVariant} />
          </TouchableOpacity>
          
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={text}
              onChangeText={(t) => { setText(t); handleTyping(); }}
              placeholder="Message..."
              placeholderTextColor={colors.outline}
              multiline
              maxLength={500}
            />
          </View>

          <TouchableOpacity
            style={[styles.sendButton, (!text.trim() && !sending) && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!text.trim() || sending}
            activeOpacity={0.8}
          >
            <MaterialIcons name="send" size={24} color={colors.surface} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingTop: Platform.OS === "android" ? 40 : 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    paddingTop: spacing.sm,
    borderBottomWidth: 1.5,
    borderColor: colors.surfaceContainerHigh,
  },
  backButton: { padding: spacing.sm },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryContainer,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: spacing.sm,
    marginRight: spacing.md,
  },
  headerInfo: { flex: 1, justifyContent: "center" },
  callButton: { padding: spacing.sm, backgroundColor: colors.surfaceContainerHigh, borderRadius: 24 },
  listContent: { padding: spacing.md, paddingBottom: spacing.xl },
  messageWrapper: { marginBottom: spacing.md, width: "100%" },
  messageWrapperMe: { alignItems: "flex-end" },
  messageWrapperThem: { alignItems: "flex-start" },
  messageBubble: {
    maxWidth: "75%",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  messageMe: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  messageThem: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    borderBottomLeftRadius: 4,
  },
  messageFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: spacing.xs,
  },
  timeText: { fontSize: 10, fontWeight: "bold" },
  readIcon: { marginLeft: 4 },
  imageContainer: { marginBottom: spacing.sm },
  messageImage: { width: 220, height: 220, borderRadius: 16 },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: spacing.xxl },
  emptyAvatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.surfaceContainerHigh, justifyContent: "center", alignItems: "center", marginBottom: spacing.xl },
  emptyTitle: { fontWeight: "bold", marginBottom: spacing.sm },
  emptyText: { textAlign: "center", lineHeight: 22 },
  sendingIndicator: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: spacing.sm },
  composerContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: spacing.md,
    paddingBottom: Platform.OS === "ios" ? 32 : spacing.md,
    backgroundColor: colors.surfaceContainerLowest,
    borderTopWidth: 1.5,
    borderColor: colors.surfaceContainerHigh,
  },
  attachButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceContainerHigh,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  inputWrapper: {
    flex: 1,
    minHeight: 52,
    maxHeight: 120,
    backgroundColor: colors.surface,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    marginHorizontal: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: Platform.OS === "ios" ? 14 : 10,
    justifyContent: "center",
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.onSurface,
    fontFamily: "Outfit_400Regular",
  },
  sendButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  sendButtonDisabled: {
    backgroundColor: colors.outlineVariant,
    shadowOpacity: 0,
    elevation: 0,
  },
});
