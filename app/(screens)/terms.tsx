import React from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "../../components/ui/Text";
import { colors, spacing } from "../../lib/theme";

export default function TermsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
        </Pressable>
        <Text variant="titleLarge" color="onSurface" style={styles.headerTitle}>
          Terms of Service
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="headlineSmall" color="onSurface" style={styles.sectionTitle}>
          1. Introduction
        </Text>
        <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.paragraph}>
          Welcome to Plugg. By accessing our mobile application, you agree to be bound by these Terms of Service. Please read them carefully.
        </Text>

        <Text variant="headlineSmall" color="onSurface" style={styles.sectionTitle}>
          2. Use of Service
        </Text>
        <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.paragraph}>
          Plugg connects clients with professional service providers. We act as an intermediary platform and do not directly provide home services. All agreements are between the client and the independent professional.
        </Text>

        <Text variant="headlineSmall" color="onSurface" style={styles.sectionTitle}>
          3. Plugg Plus
        </Text>
        <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.paragraph}>
          Subscriptions to Plugg Plus offer priority bookings and zero service fees. Subscriptions are billed on a recurring basis and can be canceled at any time from your account settings.
        </Text>

        <Text variant="headlineSmall" color="onSurface" style={styles.sectionTitle}>
          4. Liability & Warranties
        </Text>
        <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.paragraph}>
          While we vet our professionals, Plugg is not liable for damages or disputes arising from services rendered. We encourage all users to communicate clearly and utilize our in-app dispute resolution if needed.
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
