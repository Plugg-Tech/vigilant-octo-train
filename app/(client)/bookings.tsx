import React, { useState, useCallback, useMemo } from "react";
import { View, StyleSheet, FlatList, Pressable, SafeAreaView, Platform, RefreshControl, Image } from "react-native";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { Header } from "../../components/ui/Header";
import { EmptyState } from "../../components/ui/EmptyState";
import { getCategoryStyle } from "../../components/CategoryIcons";
import { colors, spacing, borderRadius } from "../../lib/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const getStatusColor = (status: string) => {
  switch (status) {
    case "pending": return colors.secondary;
    case "accepted": return colors.primary;
    case "in_progress": return colors.primary;
    case "completed": return "#4caf50";
    case "cancelled": return colors.error;
    default: return colors.outline;
  }
};

function BookingCard({ item, index, router }: any) {
  const style = getCategoryStyle(item.categoryName || "");
  const scale = useSharedValue(1);

  return (
    <Animated.View entering={FadeInDown.springify().damping(18).delay(index * 100)}>
      <AnimatedPressable
        style={[styles.bookingCard, useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push(`/(screens)/order/${item._id}` as any);
        }}
        onPressIn={() => (scale.value = withSpring(0.96, { damping: 15 }))}
        onPressOut={() => (scale.value = withSpring(1, { damping: 15 }))}
      >
        <View style={styles.cardHeader}>
          <View style={styles.proInfoRow}>
            <View style={[styles.iconBox, { backgroundColor: style.bgColor }]}>
              {style.image ? (
                <Image source={style.image} style={styles.iconImage} resizeMode="contain" />
              ) : (
                <MaterialIcons name="work" size={24} color={colors.primary} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleMedium" style={{ fontWeight: "bold" }}>{item.categoryName || "Service"}</Text>
              <Text variant="bodySmall" color="onSurfaceVariant" numberOfLines={1}>
                Pro: {item.pro?.fullName || "Assigning..."}
              </Text>
            </View>
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "15" }]}>
            <Text variant="labelSmall" style={{ color: getStatusColor(item.status), fontWeight: "bold" }}>
              {item.status.replace("_", " ").toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.cardFooter}>
          <View>
            <Text variant="labelMedium" color="outline">Scheduled for</Text>
            <Text variant="bodyMedium" color="onSurface" style={{ marginTop: 2, fontWeight: "500" }}>
              {new Date(item.scheduledAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
            </Text>
          </View>
          
          <View style={{ alignItems: "flex-end" }}>
            <Text variant="labelMedium" color="outline">Cost</Text>
            <Text variant="titleMedium" color="primary" style={{ marginTop: 2, fontWeight: "bold" }}>
              ₦{item.amountNaira?.toLocaleString()}
            </Text>
          </View>
        </View>

        {item.status === "in_progress" && (
          <Pressable 
            style={styles.trackButton}
            onPress={(e) => {
              e.stopPropagation();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push(`/(screens)/order/${item._id}` as any);
            }}
          >
            <MaterialIcons name="near-me" size={20} color={colors.surface} />
            <Text variant="labelLarge" color="surface" style={{ fontWeight: "bold" }}>Track Pro Live</Text>
          </Pressable>
        )}

        {item.status === "completed" && !item.review && (
          <Pressable 
            style={[styles.trackButton, { backgroundColor: colors.surfaceContainerHigh }]}
            onPress={(e) => {
              e.stopPropagation();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push(`/(screens)/review/${item._id}` as any);
            }}
          >
            <MaterialIcons name="star-rate" size={20} color={colors.onSurface} />
            <Text variant="labelLarge" color="onSurface" style={{ fontWeight: "bold" }}>Rate Service</Text>
          </Pressable>
        )}
      </AnimatedPressable>
    </Animated.View>
  );
}

export default function BookingsScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<"active" | "history">("active");
  const [refreshing, setRefreshing] = useState(false);
  const bookings = useQuery(api.orders.getClientOrders);

  const onRefresh = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 800));
    setRefreshing(false);
  }, []);

  const activeBookings = useMemo(() => bookings?.filter(o => o.status === "pending" || o.status === "accepted" || o.status === "in_progress") || [], [bookings]);
  const historyBookings = useMemo(() => bookings?.filter(o => o.status === "completed" || o.status === "cancelled") || [], [bookings]);
  const displayBookings = tab === "active" ? activeBookings : historyBookings;

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="My Bookings" showBack={false} />

      {/* Chunky Pill Tabs */}
      <View style={styles.tabsContainer}>
        <View style={styles.tabsBackground}>
          <Pressable
            style={[styles.tabBtn, tab === "active" && styles.activeTabBtn]}
            onPress={() => {
              Haptics.selectionAsync();
              setTab("active");
            }}
          >
            <Text variant="labelLarge" color={tab === "active" ? "surface" : "onSurfaceVariant"} style={{ fontWeight: "bold" }}>
              Active
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tabBtn, tab === "history" && styles.activeTabBtn]}
            onPress={() => {
              Haptics.selectionAsync();
              setTab("history");
            }}
          >
            <Text variant="labelLarge" color={tab === "history" ? "surface" : "onSurfaceVariant"} style={{ fontWeight: "bold" }}>
              History
            </Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={displayBookings}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => <BookingCard item={item} index={index} router={router} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
        }
        ListEmptyComponent={
          bookings !== undefined ? (
            <EmptyState
              illustration={require("../../assets/images/empty_orders.png")}
              title={tab === "active" ? "No active bookings" : "No booking history"}
              description={tab === "active" ? "You have no active bookings at the moment. Need help? Book a pro!" : "Your completed past bookings will appear here."}
            />
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface, paddingTop: Platform.OS === "android" ? 40 : 0 },
  tabsContainer: { paddingHorizontal: spacing.xl, paddingVertical: spacing.md, backgroundColor: colors.surface },
  tabsBackground: { 
    flexDirection: "row", 
    backgroundColor: colors.surfaceContainerHigh, 
    borderRadius: 16, 
    padding: 4 
  },
  tabBtn: { 
    flex: 1, 
    alignItems: "center", 
    paddingVertical: spacing.sm, 
    borderRadius: 12 
  },
  activeTabBtn: { 
    backgroundColor: colors.primary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  list: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  bookingCard: {
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.lg,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    marginBottom: spacing.lg,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: spacing.md },
  proInfoRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, flex: 1 },
  iconBox: { width: 48, height: 48, borderRadius: 16, justifyContent: "center", alignItems: "center" },
  iconImage: { width: 32, height: 32 },
  statusBadge: { paddingHorizontal: spacing.sm, paddingVertical: 6, borderRadius: borderRadius.full },
  cardDivider: { height: 1.5, backgroundColor: colors.outlineVariant, borderStyle: "dashed", marginBottom: spacing.md },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  trackButton: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center", 
    gap: spacing.sm, 
    backgroundColor: colors.primary, 
    padding: spacing.md, 
    borderRadius: 12, 
    marginTop: spacing.lg 
  },
});
