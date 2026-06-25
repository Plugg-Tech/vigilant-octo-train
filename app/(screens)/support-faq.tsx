import React from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "../../components/ui/Text";
import { colors, spacing, borderRadius } from "../../lib/theme";

const FAQ_SECTIONS = [
  {
    title: "Account & Profile",
    items: ["How to reset my password?", "Updating my profile picture", "How to delete my account"],
  },
  {
    title: "Payments & Pricing",
    items: ["What is the Service Fee?", "Refund Policy", "How do I withdraw the funds in my wallet?", "What is Surge Fee?"],
  },
  {
    title: "Trust & Safety",
    items: ["How are pros verified?", "Reporting a user", "Safety guidelines during a job"],
  },
];

export default function SupportFaqScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
        </Pressable>
        <Text variant="titleLarge" color="onSurface" style={styles.headerTitle}>
          Help Center
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {FAQ_SECTIONS.map((section, sIdx) => (
          <View key={sIdx} style={styles.section}>
            <Text variant="titleMedium" color="primary" style={styles.sectionTitle}>
              {section.title}
            </Text>
            <View style={styles.card}>
              {section.items.map((item, iIdx) => (
                <React.Fragment key={iIdx}>
                  <Pressable style={styles.itemRow}>
                    <Text variant="bodyLarge" color="onSurface" style={styles.itemText}>{item}</Text>
                    <MaterialIcons name="chevron-right" size={20} color={colors.onSurfaceVariant} />
                  </Pressable>
                  {iIdx < section.items.length - 1 && <View style={styles.divider} />}
                </React.Fragment>
              ))}
            </View>
          </View>
        ))}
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
    backgroundColor: colors.surfaceContainerLowest,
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
    paddingBottom: 40,
  },
  section: {
    marginBottom: spacing.xxl,
  },
  sectionTitle: {
    fontWeight: "bold",
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    overflow: "hidden",
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.lg,
  },
  itemText: {
    flex: 1,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: colors.outlineVariant,
    marginLeft: spacing.lg, // align with text
  },
});
