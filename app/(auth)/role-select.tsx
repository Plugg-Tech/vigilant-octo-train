import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Text } from "../../components/ui/Text";
import { PluggLogo } from "../../components/ui/PluggLogo";
import { colors, spacing, borderRadius } from "../../lib/theme";
import { MaterialIcons } from "@expo/vector-icons";

export default function RoleSelectScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <PluggLogo size="lg" />
        <Text variant="headlineSmall" color="onSurfaceVariant" style={styles.subtitle}>
          What brings you here?
        </Text>
      </View>

      <View style={styles.cards}>
        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/(auth)/onboarding-client")}
          activeOpacity={0.8}
        >
          <View style={[styles.iconCircle, { backgroundColor: colors.primaryContainer }]}>
            <MaterialIcons name="search" size={32} color={colors.primary} />
          </View>
          <Text variant="titleLarge" color="onSurface" style={styles.cardTitle}>
            I need help
          </Text>
          <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.cardDesc}>
            Find verified professionals for any job
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/(auth)/onboarding-pro")}
          activeOpacity={0.8}
        >
          <View style={[styles.iconCircle, { backgroundColor: colors.tertiaryContainer }]}>
            <MaterialIcons name="handyman" size={32} color={colors.tertiary} />
          </View>
          <Text variant="titleLarge" color="onSurface" style={styles.cardTitle}>
            I provide services
          </Text>
          <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.cardDesc}>
            Earn money with your skills
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface, padding: spacing.xl },
  header: { alignItems: "center", marginTop: 60, marginBottom: spacing.xxxxl },
  subtitle: { marginTop: spacing.sm },
  cards: { gap: spacing.lg },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: borderRadius.xl,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    padding: spacing.xl,
    alignItems: "center",
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  cardTitle: { marginBottom: spacing.xs },
  cardDesc: { textAlign: "center" },
});
