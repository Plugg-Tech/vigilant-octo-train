import React from "react";
import { View, StyleSheet, ScrollView, Pressable, TextInput, Platform, useWindowDimensions } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "./ui/Text";
import { colors, spacing, borderRadius } from "../lib/theme";

const MOCK_RECENT_TICKETS = [
  { id: "#TKT-4921", issue: "Payment issue with booking", status: "Open", date: "Just now" },
  { id: "#TKT-4810", issue: "How to update profile", status: "Closed", date: "2 days ago" },
];

interface SupportHubProps {
  onChatsPress?: () => void;
  userType?: "client" | "pro";
}

export function SupportHub({ userType = "client" }: SupportHubProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  
  // 2 columns, account for padding
  const cardWidth = (width - spacing.xl * 2 - spacing.md) / 2;

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <Text variant="headlineLarge" color="onSurface" style={styles.headerTitle}>
          How can we help{"\n"}you today?
        </Text>

        <View style={styles.searchContainer}>
          <MaterialIcons name="search" size={24} color={colors.onSurfaceVariant} style={styles.searchIcon} />
          <TextInput 
            placeholder="Search for articles, topics..."
            placeholderTextColor={colors.onSurfaceVariant}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.gridContainer}>
          <Pressable 
            style={[styles.gridCard, { width: cardWidth }]} 
            onPress={() => router.push("/(screens)/support-messages")}
          >
            <View style={styles.cardIconWrapper}>
              <MaterialIcons name="chat-bubble-outline" size={24} color={colors.primary} />
            </View>
            <Text variant="titleMedium" color="onSurface" style={styles.cardTitle}>Live Chat</Text>
            <Text variant="bodySmall" color="onSurfaceVariant">Talk to an agent now</Text>
          </Pressable>

          <Pressable 
            style={[styles.gridCard, { width: cardWidth }]}
            onPress={() => router.push("/(screens)/support-faq")}
          >
            <View style={styles.cardIconWrapper}>
              <MaterialIcons name="menu-book" size={24} color={colors.primary} />
            </View>
            <Text variant="titleMedium" color="onSurface" style={styles.cardTitle}>Help Center</Text>
            <Text variant="bodySmall" color="onSurfaceVariant">Read our guides</Text>
          </Pressable>

          <Pressable style={[styles.gridCard, { width: cardWidth }]}>
            <View style={styles.cardIconWrapper}>
              <MaterialIcons name="call" size={24} color={colors.primary} />
            </View>
            <Text variant="titleMedium" color="onSurface" style={styles.cardTitle}>Request a Call</Text>
            <Text variant="bodySmall" color="onSurfaceVariant">We'll call you back</Text>
          </Pressable>

          <Pressable style={[styles.gridCard, { width: cardWidth }]}>
            <View style={styles.cardIconWrapper}>
              <MaterialIcons name="email" size={24} color={colors.primary} />
            </View>
            <Text variant="titleMedium" color="onSurface" style={styles.cardTitle}>Send an Email</Text>
            <Text variant="bodySmall" color="onSurfaceVariant">Get help via email</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text variant="titleLarge" color="onSurface" style={styles.sectionTitle}>
            Recent Tickets
          </Text>
          <View style={styles.listContainer}>
            {MOCK_RECENT_TICKETS.map((ticket, index) => (
              <Pressable key={index} style={styles.ticketCard}>
                <View style={styles.ticketHeader}>
                  <Text variant="labelMedium" color="onSurfaceVariant">{ticket.id}</Text>
                  <View style={[styles.statusBadge, ticket.status === "Closed" && styles.statusClosed]}>
                    <Text 
                      variant="labelSmall" 
                      style={{ color: ticket.status === "Closed" ? colors.onSurfaceVariant : colors.primary, fontWeight: "bold" }}
                    >
                      {ticket.status}
                    </Text>
                  </View>
                </View>
                <Text variant="titleMedium" color="onSurface" style={styles.ticketIssue}>{ticket.issue}</Text>
                <Text variant="bodySmall" color="onSurfaceVariant">{ticket.date}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLowest, // crisp white
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: Platform.OS === "ios" ? 100 : 80,
  },
  headerTitle: {
    fontWeight: "bold",
    letterSpacing: -0.5,
    marginBottom: spacing.xl,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: borderRadius.md,
    height: 56,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Outfit_400Regular",
    fontSize: 16,
    color: colors.onSurface,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  gridCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryContainer,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  section: {
    marginTop: spacing.md,
  },
  sectionTitle: {
    fontWeight: "bold",
    marginBottom: spacing.lg,
  },
  listContainer: {
    gap: spacing.md,
  },
  ticketCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  ticketHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  statusBadge: {
    backgroundColor: colors.primaryContainer,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: borderRadius.full,
  },
  statusClosed: {
    backgroundColor: colors.surfaceVariant,
  },
  ticketIssue: {
    fontWeight: "500",
    marginBottom: spacing.xs,
  },
});
