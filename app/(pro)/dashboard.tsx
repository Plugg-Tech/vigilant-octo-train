import React from "react";
import { View, StyleSheet, ScrollView, SafeAreaView, Platform, RefreshControl, Alert, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { api } from "../../convex/_generated/api";
import { MaterialIcons } from "@expo/vector-icons";
import { Text } from "../../components/ui/Text";
import { EmptyState } from "../../components/ui/EmptyState";
import { colors, spacing, borderRadius } from "../../lib/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function BouncyActionCard({ icon, color, label, badgeCount, onPress }: any) {
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 12, stiffness: 90 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 90 });
  };

  return (
    <AnimatedPressable
      style={[styles.actionCard, useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <View style={[styles.actionIconBg, { backgroundColor: `${color}15` }]}>
        <MaterialIcons name={icon} size={32} color={color} />
      </View>
      <Text variant="labelLarge" style={styles.actionLabel}>{label}</Text>
      {badgeCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeCount}</Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const { signOut } = useAuthActions();
  const currentUser = useQuery(api.users.getCurrentUser);
  const stats = useQuery(api.proStats.getProStats);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary, paddingTop: Platform.OS === "android" ? 40 : 0 }}>
      {/* Hero Header */}
      <View style={styles.header}>
        <View>
          <Text variant="bodyLarge" color="onPrimary" style={{ opacity: 0.8 }}>{greeting()}</Text>
          <Text variant="headlineMedium" color="onPrimary" style={{ fontWeight: "900", fontSize: 32 }}>
            {currentUser?.fullName?.split(" ")[0] || "Pro"}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable style={styles.modeSwitch} onPress={() => router.replace("/(client)")}>
            <MaterialIcons name="swap-horiz" size={20} color={colors.onPrimary} />
            <Text variant="labelLarge" color="onPrimary" style={{ fontWeight: "bold" }}>Client</Text>
          </Pressable>
          <Pressable
            style={styles.signOutBtn}
            onPress={() => {
              Alert.alert("Sign Out", "Are you sure?", [
                { text: "Cancel", style: "cancel" },
                { text: "Sign Out", style: "destructive", onPress: () => signOut() },
              ]);
            }}
          >
            <MaterialIcons name="logout" size={20} color={colors.surface} />
          </Pressable>
        </View>
      </View>

      {/* Main Content with rounded top */}
      <ScrollView 
        contentContainerStyle={styles.content} 
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: spacing.md }}
      >
        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: colors.actionPrimary }]}>
            <MaterialIcons name="lock" size={32} color={colors.onActionPrimary} />
            <Text variant="displaySmall" style={[styles.statValuePrimary, { color: colors.onActionPrimary }]}>
              ₦{(stats?.activeEscrow ?? 0).toLocaleString()}
            </Text>
            <Text variant="bodyLarge" style={{ color: colors.onActionPrimary, fontWeight: "800" }}>Escrow Secured</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialIcons name="account-balance-wallet" size={32} color={colors.primary} />
            <Text variant="displaySmall" color="primary" style={styles.statValue}>
              ₦{(stats?.walletBalance ?? 0).toLocaleString()}
            </Text>
            <Text variant="bodyLarge" color="textSecondary" style={{ fontWeight: "800" }}>Wallet Balance</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <MaterialIcons name="star" size={28} color={colors.starRating} />
            <Text variant="displaySmall" style={styles.statValue}>{stats?.avgRating ?? 0}</Text>
            <Text variant="bodyLarge" color="textSecondary">Rating</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialIcons name="trending-up" size={28} color="#4caf50" />
            <Text variant="displaySmall" style={styles.statValue}>
              ₦{(stats?.thisMonthEarnings ?? 0).toLocaleString()}
            </Text>
            <Text variant="bodyLarge" color="textSecondary">This Month</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <BouncyActionCard
              icon="inbox"
              color={colors.primary}
              label="Requests"
              badgeCount={stats?.pendingJobs ?? 0}
              onPress={() => router.push("/(pro)/requests")}
            />
            <BouncyActionCard
              icon="calendar-today"
              color={colors.secondary}
              label="Schedule"
              badgeCount={0}
              onPress={() => router.push("/(pro)/schedule")}
            />
            <BouncyActionCard
              icon="account-balance-wallet"
              color="#4caf50"
              label="Wallet"
              badgeCount={0}
              onPress={() => router.push("/(pro)/wallet")}
            />
            <BouncyActionCard
              icon="person"
              color={colors.outline}
              label="Profile"
              badgeCount={0}
              onPress={() => router.replace("/(client)")}
            />
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="titleLarge" style={{ fontWeight: "bold" }}>Recent Activity</Text>
            <Pressable onPress={() => router.push("/(pro)/requests")}>
              <Text variant="labelLarge" color="primary">See All</Text>
            </Pressable>
          </View>

          {(stats?.recentOrders ?? []).length === 0 ? (
            <EmptyState
              illustration={require("../../assets/images/empty_orders.png")}
              title="No active jobs"
              description="New job requests will appear here when clients book you."
            />
          ) : (
            (stats?.recentOrders ?? []).map((order) => (
              <View key={order._id} style={styles.activityCard}>
                <View style={styles.activityIcon}>
                  <MaterialIcons name="payment" size={24} color={colors.primary} />
                </View>
                <View style={styles.activityDetails}>
                  <Text variant="titleMedium" style={{ fontWeight: "bold" }}>{order.categoryName}</Text>
                  <Text variant="bodyMedium" color="textSecondary">
                    {order.client?.fullName || "Client"} • {new Date(order.updatedAt).toLocaleDateString()}
                  </Text>
                </View>
                <Text variant="titleLarge" color="primary" style={{ fontWeight: "bold" }}>
                  +₦{order.amountNaira.toLocaleString()}
                </Text>
              </View>
            ))
          )}
        </View>

        {/* Earnings Summary */}
        <View style={styles.earningsCard}>
          <View style={styles.earningsHeader}>
            <View style={styles.earningsIconBg}>
              <MaterialIcons name="analytics" size={28} color={colors.primary} />
            </View>
            <Text variant="titleLarge" style={{ fontWeight: "bold" }}>Earnings Summary</Text>
          </View>
          <View style={styles.earningsRow}>
            <Text variant="bodyLarge" color="textSecondary">Total Earned</Text>
            <Text variant="titleMedium">₦{(stats?.totalEarnings ?? 0).toLocaleString()}</Text>
          </View>
          <View style={styles.earningsRow}>
            <Text variant="bodyLarge" color="textSecondary">Platform Fee (10%)</Text>
            <Text variant="titleMedium" color="error">-₦{(stats?.platformFee ?? 0).toLocaleString()}</Text>
          </View>
          <View style={[styles.earningsRow, styles.earningsTotal]}>
            <Text variant="titleLarge" style={{ fontWeight: "bold" }}>Net Earnings</Text>
            <Text variant="displaySmall" color="primary">₦{(stats?.netEarnings ?? 0).toLocaleString()}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: colors.surface, 
    paddingTop: Platform.OS === "android" ? 40 : 0 
  },
  header: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    paddingHorizontal: spacing.xl, 
    paddingTop: spacing.lg, 
    paddingBottom: spacing.md 
  },
  headerRight: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: spacing.md 
  },
  modeSwitch: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: spacing.xs, 
    backgroundColor: colors.surface, 
    paddingHorizontal: spacing.md, 
    paddingVertical: spacing.sm, 
    borderRadius: 24, 
  },
  signOutBtn: { 
    backgroundColor: colors.surface, 
    padding: spacing.sm, 
    borderRadius: 24, 
  },
  content: { 
    padding: spacing.xl,
    paddingBottom: spacing.xxxl 
  },
  statsGrid: { 
    flexDirection: "row", 
    gap: spacing.md, 
    marginBottom: spacing.xl 
  },
  statCard: { 
    flex: 1, 
    backgroundColor: colors.surface, 
    padding: spacing.lg, 
    borderRadius: 16, 
    borderWidth: 1, 
    borderColor: colors.outlineVariant 
  },
  statValuePrimary: { 
    fontWeight: "900", 
    marginVertical: spacing.xs,
    color: colors.primary
  },
  statValue: { 
    fontWeight: "900", 
    marginVertical: spacing.xs 
  },
  statLabelPrimary: { 
    color: "rgba(255,255,255,0.8)" 
  },
  section: { 
    marginBottom: spacing.xl 
  },
  sectionHeader: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginBottom: spacing.lg 
  },
  sectionTitle: { 
    marginBottom: spacing.lg,
    fontWeight: "bold",
  },
  actionsGrid: { 
    flexDirection: "row", 
    flexWrap: "wrap", 
    gap: spacing.md,
    justifyContent: "space-between",
  },
  actionCard: { 
    width: "47%", 
    backgroundColor: colors.surfaceContainerLowest, 
    padding: spacing.lg, 
    borderRadius: 24, 
    borderWidth: 2, 
    borderColor: colors.outlineVariant, 
    alignItems: "center", 
    position: "relative",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIconBg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  actionLabel: { 
    textAlign: "center",
    fontWeight: "600",
  },
  badge: { 
    position: "absolute", 
    top: spacing.sm, 
    right: spacing.sm, 
    backgroundColor: colors.error, 
    borderRadius: 12, 
    minWidth: 24, 
    height: 24, 
    justifyContent: "center", 
    alignItems: "center", 
    paddingHorizontal: spacing.xs,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  badgeText: { 
    color: colors.onPrimary, 
    fontSize: 12, 
    fontWeight: "800" 
  },
  activityCard: { 
    flexDirection: "row", 
    alignItems: "center", 
    backgroundColor: colors.surfaceContainerLowest, 
    padding: spacing.lg, 
    borderRadius: 24, 
    borderWidth: 2, 
    borderColor: colors.outlineVariant, 
    marginBottom: spacing.md,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 4,
  },
  activityIcon: { 
    width: 48, 
    height: 48, 
    borderRadius: 16, 
    backgroundColor: colors.primaryContainer, 
    justifyContent: "center", 
    alignItems: "center", 
    marginRight: spacing.md 
  },
  activityDetails: { 
    flex: 1 
  },
  earningsCard: { 
    backgroundColor: colors.surfaceContainerLowest, 
    padding: spacing.xl, 
    borderRadius: 24, 
    borderWidth: 2, 
    borderColor: colors.outlineVariant, 
    marginBottom: spacing.xl,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  earningsHeader: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.xl },
  earningsIconBg: { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.primaryContainer, justifyContent: "center", alignItems: "center" },
  earningsRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginBottom: spacing.md 
  },
  earningsTotal: { 
    borderTopWidth: 1.5, 
    borderTopColor: colors.outlineVariant, 
    paddingTop: spacing.lg, 
    marginTop: spacing.sm 
  },
});
