import React, { useState } from "react";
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

const FAQ_ANSWERS: Record<string, string> = {
  "How to reset my password?": "Go to the sign-in page, tap 'Forgot Password', and enter your email. We will send you an OTP and link to reset your password.",
  "Updating my profile picture": "Open the Account tab, tap 'Profile Details', tap your profile image, and upload or take a new picture.",
  "How to delete my account": "Contact Plugg Support via email at support@plugg.com or start a live chat. We will securely erase your data and close your account.",
  "What is the Service Fee?": "Plugg charges a 10% service fee to maintain the platform, verify service providers, and secure escrow payments.",
  "Refund Policy": "Escrow funds are immediately refunded to your Plugg wallet if a provider cancels, declines, or fails to complete the service request.",
  "How do I withdraw the funds in my wallet?": "Navigate to the Wallet tab (under Pro dashboard), click 'Withdraw', input your bank details, and the funds will be transferred to your bank account.",
  "What is Surge Fee?": "Surge fee is a dynamic price adjustment added during peak times to attract more service professionals to your area.",
  "How are pros verified?": "Every professional must submit a valid government ID (e.g., Passport, Driver's License) and a real-time matching selfie. We review and approve them within 24 hours.",
  "Reporting a user": "You can report a user from their profile page or within a chat conversation. Our safety team reviews all reports immediately.",
  "Safety guidelines during a job": "Communicate only via Plugg, verify the pro's profile card when they arrive, keep payments in escrow until delivery, and contact emergency support if needed.",
};

export default function SupportFaqScreen() {
  const router = useRouter();
  const [expandedIndex, setExpandedIndex] = useState<string | null>(null);

  const toggleExpand = (sectionTitle: string, itemIndex: number) => {
    const key = `${sectionTitle}-${itemIndex}`;
    setExpandedIndex(expandedIndex === key ? null : key);
  };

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
              {section.items.map((item, iIdx) => {
                const isExpanded = expandedIndex === `${section.title}-${iIdx}`;
                return (
                  <React.Fragment key={iIdx}>
                    <Pressable 
                      style={styles.itemRow}
                      onPress={() => toggleExpand(section.title, iIdx)}
                    >
                      <View style={{ flex: 1, paddingRight: spacing.md }}>
                        <Text variant="bodyLarge" color="onSurface" style={styles.itemText}>{item}</Text>
                        {isExpanded && (
                          <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.answerText}>
                            {FAQ_ANSWERS[item] || "Answer not available."}
                          </Text>
                        )}
                      </View>
                      <MaterialIcons 
                        name={isExpanded ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
                        size={20} 
                        color={colors.onSurfaceVariant} 
                      />
                    </Pressable>
                    {iIdx < section.items.length - 1 && <View style={styles.divider} />}
                  </React.Fragment>
                );
              })}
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
  answerText: {
    marginTop: spacing.sm,
    lineHeight: 20,
    fontWeight: "400",
  },
  divider: {
    height: 1,
    backgroundColor: colors.outlineVariant,
    marginLeft: spacing.lg, // align with text
  },
});
