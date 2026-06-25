import React from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "../../components/ui/Text";
import { colors, spacing } from "../../lib/theme";

export default function PrivacyScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
        </Pressable>
        <Text variant="titleLarge" color="onSurface" style={styles.headerTitle}>
          Privacy Policy
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="headlineSmall" color="onSurface" style={styles.sectionTitle}>
          1. Data Collection
        </Text>
        <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.paragraph}>
          We collect personal data including your name, email address, phone number, and location data to provide and improve our services.
        </Text>

        <Text variant="headlineSmall" color="onSurface" style={styles.sectionTitle}>
          2. Use of Information
        </Text>
        <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.paragraph}>
          Your location is used to connect you with nearby professionals. We do not sell your personal data to third parties. We use your contact information to communicate updates regarding your bookings.
        </Text>

        <Text variant="headlineSmall" color="onSurface" style={styles.sectionTitle}>
          3. Data Security
        </Text>
        <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.paragraph}>
          We implement standard security measures to protect your personal information. Chat messages are securely transmitted and stored.
        </Text>

        <Text variant="headlineSmall" color="onSurface" style={styles.sectionTitle}>
          4. Your Rights
        </Text>
        <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.paragraph}>
          You have the right to request access to or deletion of your personal data at any time through your account settings or by contacting support.
        </Text>
        
        <View style={styles.footerSpacer} />
      </ScrollView>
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
    padding: spacing.xl,
  },
  sectionTitle: {
    fontWeight: "bold",
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  paragraph: {
    lineHeight: 24,
  },
  footerSpacer: {
    height: 100,
  }
});
