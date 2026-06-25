import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Dimensions, Pressable, Platform, SafeAreaView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "convex/react";
import { MaterialIcons } from "@expo/vector-icons";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Text } from "../../../components/ui/Text";
import { Button } from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Skeleton";
import { colors, spacing, borderRadius } from "../../../lib/theme";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

const { width } = Dimensions.get("window");

export default function ProProfileScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const proId = id as Id<"pros">;
  const pro = useQuery(api.services.getProById, { proId });
  const reviewStats = useQuery(api.services.getProReviewStats, { proId });

  const [aboutExpanded, setAboutExpanded] = useState(false);

  const handleBookNow = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/(screens)/booking/${proId}`);
  };

  if (pro === undefined || reviewStats === undefined) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
          </Pressable>
        </View>
        <View style={{ padding: spacing.xl, alignItems: "center" }}>
          <Skeleton width={120} height={120} variant="circular" />
          <Skeleton width={200} height={24} style={{ marginTop: spacing.xl }} />
          <Skeleton width={150} height={16} style={{ marginTop: spacing.sm }} />
        </View>
      </SafeAreaView>
    );
  }

  if (pro === null) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text variant="titleLarge">Professional not found.</Text>
          <Button label="Go Back" onPress={() => router.back()} style={{ marginTop: spacing.xl }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        {/* Header Area */}
        <View style={styles.headerBackground}>
          <SafeAreaView>
            <View style={styles.headerRow}>
              <Pressable onPress={() => router.back()} style={styles.backBtn}>
                <MaterialIcons name="arrow-back" size={24} color={colors.onPrimary} />
              </Pressable>
            </View>
          </SafeAreaView>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarWrapper}>
            {/* Fallback avatar */}
            <View style={styles.avatarPlaceholder}>
              <MaterialIcons name="person" size={60} color={colors.outline} />
            </View>
            {pro.isVerified && (
              <View style={styles.verifiedBadge}>
                <MaterialIcons name="verified" size={20} color={colors.primary} />
              </View>
            )}
          </View>

          <Text variant="headlineMedium" style={styles.nameText}>{pro.fullName}</Text>
          <Text variant="titleMedium" color="onSurfaceVariant">{pro.categoryTitle} • {pro.businessName}</Text>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statPill}>
              <MaterialIcons name="star" size={20} color="#FFB300" />
              <Text variant="titleMedium" style={styles.statValue}>{reviewStats.average.toFixed(1)}</Text>
              <Text variant="labelSmall" color="onSurfaceVariant">({reviewStats.total})</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statPill}>
              <MaterialIcons name="task-alt" size={20} color={colors.primary} />
              <Text variant="titleMedium" style={styles.statValue}>{pro.jobsCompleted}</Text>
              <Text variant="labelSmall" color="onSurfaceVariant">Jobs</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statPill}>
              <MaterialIcons name="work-history" size={20} color={colors.secondary} />
              <Text variant="titleMedium" style={styles.statValue}>{pro.experienceYears}y</Text>
              <Text variant="labelSmall" color="onSurfaceVariant">Exp.</Text>
            </View>
          </View>
        </View>

        {/* Content Body */}
        <Animated.View entering={FadeInDown.duration(400).delay(100)} style={styles.contentBody}>
          {/* Base Price Banner */}
          <View style={styles.priceBanner}>
            <View style={styles.priceIcon}>
              <MaterialIcons name="payments" size={24} color={colors.onPrimary} />
            </View>
            <View style={{ flex: 1, paddingHorizontal: spacing.md }}>
              <Text variant="labelMedium" color="onSurfaceVariant">Base Price</Text>
              <Text variant="titleLarge" style={{ fontWeight: "900", color: colors.primary }}>
                ₦{pro.basePriceNaira.toLocaleString()}
              </Text>
            </View>
          </View>

          {/* About Section */}
          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>About</Text>
            <Text 
              variant="bodyLarge" 
              color="onSurfaceVariant" 
              numberOfLines={aboutExpanded ? undefined : 3}
              style={{ lineHeight: 24 }}
            >
              {pro.aboutText || "No description provided."}
            </Text>
            {pro.aboutText && pro.aboutText.length > 100 && (
              <Pressable onPress={() => setAboutExpanded(!aboutExpanded)} style={{ marginTop: spacing.sm }}>
                <Text variant="bodyMedium" color="primary" style={{ fontWeight: "bold" }}>
                  {aboutExpanded ? "Read less" : "Read more"}
                </Text>
              </Pressable>
            )}
          </View>

          {/* Reviews Preview */}
          <View style={styles.section}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md }}>
              <Text variant="titleLarge" style={styles.sectionTitle}>Reviews</Text>
              <Text variant="bodyMedium" color="primary" style={{ fontWeight: "bold" }}>See all</Text>
            </View>
            <View style={styles.reviewsSummaryCard}>
              <View style={styles.reviewScoreBox}>
                <Text variant="displayMedium" style={{ fontWeight: "900", color: colors.onSurface }}>
                  {reviewStats.average.toFixed(1)}
                </Text>
                <View style={{ flexDirection: "row", marginVertical: 4 }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <MaterialIcons key={s} name="star" size={16} color={s <= Math.round(reviewStats.average) ? "#FFB300" : colors.outlineVariant} />
                  ))}
                </View>
                <Text variant="labelSmall" color="onSurfaceVariant">{reviewStats.total} ratings</Text>
              </View>
              
              <View style={styles.reviewBars}>
                {[5, 4, 3, 2, 1].map((stars, index) => {
                  const count = reviewStats.breakdown[stars - 1];
                  const percentage = reviewStats.total > 0 ? (count / reviewStats.total) * 100 : 0;
                  return (
                    <View key={stars} style={styles.barRow}>
                      <Text variant="labelSmall" style={{ width: 12 }}>{stars}</Text>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { width: `${percentage}%` }]} />
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
          
          <View style={{ height: 100 }} />
        </Animated.View>
      </ScrollView>

      {/* Floating Action Bar */}
      <View style={styles.bottomBar}>
        <Button label="Book Now" onPress={handleBookNow} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContent: {
    flexGrow: 1,
  },
  headerBackground: {
    height: 180,
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerRow: {
    flexDirection: "row",
    paddingHorizontal: spacing.xl,
    paddingTop: Platform.OS === "android" ? 40 : 0,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  profileCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    marginTop: -80,
    borderRadius: 32,
    padding: spacing.xl,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: spacing.md,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.surfaceContainerHigh,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: colors.surface,
  },
  verifiedBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 2,
  },
  nameText: {
    fontWeight: "900",
    marginBottom: 4,
    textAlign: "center",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
    width: "100%",
  },
  statPill: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.outlineVariant,
  },
  statValue: {
    fontWeight: "bold",
  },
  contentBody: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  priceBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryContainer,
    borderRadius: 24,
    padding: spacing.lg,
    marginBottom: spacing.xxl,
  },
  priceIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  section: {
    marginBottom: spacing.xxxl,
  },
  sectionTitle: {
    fontWeight: "bold",
    marginBottom: spacing.md,
  },
  reviewsSummaryCard: {
    flexDirection: "row",
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 24,
    padding: spacing.lg,
  },
  reviewScoreBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingRight: spacing.xl,
    borderRightWidth: 1,
    borderRightColor: colors.outlineVariant,
  },
  reviewBars: {
    flex: 1,
    paddingLeft: spacing.xl,
    justifyContent: "center",
    gap: 6,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  barTrack: {
    flex: 1,
    height: 6,
    backgroundColor: colors.outlineVariant,
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    backgroundColor: "#FFB300",
    borderRadius: 3,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: Platform.OS === "ios" ? 34 : spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 16,
  },
});
