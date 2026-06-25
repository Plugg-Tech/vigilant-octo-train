import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable, TextInput, KeyboardAvoidingView, Platform, Keyboard, Alert } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "../../components/ui/Text";
import { colors, spacing, borderRadius } from "../../lib/theme";

const INITIAL_MESSAGES = [
  { id: 1, text: "Hi Emmanuel 👋 How can we help you today?", isUser: false, time: "10:00 AM" },
];

export default function SupportChatScreen() {
  const router = useRouter();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState("");

  const handleSend = () => {
    if (!inputText.trim()) return;
    setMessages([...messages, { id: Date.now(), text: inputText.trim(), isUser: true, time: "Just now" }]);
    setInputText("");
    Keyboard.dismiss();
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <SafeAreaView edges={["top"]} style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
        </Pressable>
        
        <View style={styles.agentInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>P</Text>
          </View>
          <View>
            <Text variant="titleMedium" color="onSurface" style={styles.agentName}>
              Plugg Support
            </Text>
            <View style={styles.onlineStatus}>
              <View style={styles.onlineDot} />
              <Text variant="bodySmall" color="onSurfaceVariant">Typically replies in minutes</Text>
            </View>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView 
        contentContainerStyle={styles.chatCanvas}
        showsVerticalScrollIndicator={false}
      >
        <Text variant="labelSmall" color="onSurfaceVariant" style={styles.dateHeader}>Today</Text>
        
        {messages.map((msg) => (
          <View key={msg.id} style={[styles.messageBubbleWrapper, msg.isUser ? styles.msgRight : styles.msgLeft]}>
            <View style={[styles.messageBubble, msg.isUser ? styles.bubbleUser : styles.bubbleAgent]}>
              <Text variant="bodyLarge" color={msg.isUser ? "onPrimary" : "onSurface"}>
                {msg.text}
              </Text>
            </View>
            <Text variant="labelSmall" color="onSurfaceVariant" style={styles.msgTime}>
              {msg.time}
            </Text>
          </View>
        ))}
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={styles.inputArea}>
        <View style={styles.inputContainer}>
          <Pressable 
            style={styles.attachBtn}
            onPress={() => {
              Alert.alert("Attachment", "Attachments are disabled in the support chat demo.");
            }}
          >
            <MaterialIcons name="add" size={24} color={colors.onSurfaceVariant} />
          </Pressable>
          <TextInput 
            value={inputText}
            onChangeText={setInputText}
            placeholder="Type a message..."
            placeholderTextColor={colors.onSurfaceVariant}
            style={styles.input}
            multiline
          />
          <Pressable 
            style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <MaterialIcons name="send" size={20} color={colors.onPrimary} />
          </Pressable>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLowest,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surfaceContainerLowest,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  backBtn: {
    padding: spacing.sm,
    marginRight: spacing.sm,
  },
  agentInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  avatarText: {
    color: colors.onPrimary,
    fontWeight: "bold",
    fontSize: 18,
  },
  agentName: {
    fontWeight: "bold",
  },
  onlineStatus: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981", // active green
    marginRight: spacing.xs,
  },
  chatCanvas: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  dateHeader: {
    textAlign: "center",
    marginBottom: spacing.xl,
  },
  messageBubbleWrapper: {
    marginBottom: spacing.lg,
    maxWidth: "80%",
  },
  msgLeft: {
    alignSelf: "flex-start",
  },
  msgRight: {
    alignSelf: "flex-end",
  },
  messageBubble: {
    padding: spacing.md,
    borderRadius: 20,
    marginBottom: spacing.xs,
  },
  bubbleAgent: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderBottomLeftRadius: 4,
  },
  bubbleUser: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  msgTime: {
    alignSelf: "flex-end",
  },
  inputArea: {
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 24,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  attachBtn: {
    padding: spacing.sm,
    marginBottom: 2,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    fontFamily: "Outfit_400Regular",
    fontSize: 16,
    color: colors.onSurface,
    paddingTop: Platform.OS === "ios" ? 10 : 8,
    paddingBottom: Platform.OS === "ios" ? 10 : 8,
    paddingHorizontal: spacing.sm,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 2,
  },
  sendBtnDisabled: {
    backgroundColor: colors.surfaceVariant,
  },
});
