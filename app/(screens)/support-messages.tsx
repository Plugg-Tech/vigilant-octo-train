import React from "react";
import { View, StyleSheet, Pressable, Image } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { colors, spacing } from "../../lib/theme";

export default function SupportMessagesScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
        </Pressable>
        <Text variant="titleLarge" color="onSurface" style={styles.headerTitle}>
          Conversations
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.emptyStateContainer}>
          <Image 
            source={require("../../assets/images/empty_messages.png")} 
            style={styles.illustration} 
            resizeMode="contain" 
          />
          <Text variant="headlineSmall" color="onSurface" style={styles.emptyTitle}>
            No active chats
          </Text>
          <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.emptyDesc}>
            You don't have any ongoing conversations right now. Need help?
          </Text>
          <Button 
            label="Start a new chat" 
            onPress={() => router.push("/(screens)/support-chat")}
            style={styles.btn}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLowest,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  backBtn: {
    padding: spacing.xs,
    marginRight: spacing.md,
    marginLeft: -spacing.xs,
  },
  headerTitle: {
    fontWeight: "bold",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
  },
  emptyStateContainer: {
    alignItems: "center",
    maxWidth: 320,
  },
  illustration: {
    width: 200,
    height: 160,
    marginBottom: spacing.xl,
  },
  emptyTitle: {
    fontWeight: "bold",
    marginBottom: spacing.sm,
  },
  emptyDesc: {
    textAlign: "center",
    marginBottom: spacing.xxl,
    lineHeight: 24,
  },
  btn: {
    paddingHorizontal: spacing.xxl,
  },
});
