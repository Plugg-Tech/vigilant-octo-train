import React, { useState, useCallback, useEffect, useRef } from "react";
import { View, StyleSheet, ScrollView, SafeAreaView, Platform, RefreshControl, Pressable, Dimensions, Image, Alert, ActivityIndicator } from "react-native";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, withRepeat } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { CategoryCard } from "../../components/CategoryCard";
import { Skeleton } from "../../components/ui/Skeleton";
import { Icons } from "../../components/Icons";
import { LocationPicker, LocationResult } from "../../components/ui/LocationPicker";
import { EmptyState } from "../../components/ui/EmptyState";
import { FilterBottomSheet } from "../../components/ui/FilterBottomSheet";
import { SearchBar } from "../../components/ui/SearchBar";
import { colors, spacing, borderRadius } from "../../lib/theme";
import { useLocation } from "../../lib/useLocation";

const { width } = Dimensions.get("window");
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Adverts Data
const HERO_ADVERTS = [
  { id: "1", title: "Pay less with Plugg Plus", subtitle: "Zero service fees & priority bookings", color: "#2563EB", image: "https://cdn-icons-png.flaticon.com/512/2874/2874251.png" },
  { id: "2", title: "Weekend Discount", subtitle: "20% off all cleaning services", color: "#FF3D00", image: "https://cdn-icons-png.flaticon.com/512/2950/2950669.png" },
  { id: "3", title: "New to Plugg?", subtitle: "Get N2000 off your first service", color: "#673AB7", image: "https://cdn-icons-png.flaticon.com/512/3135/3135695.png" }
];

function HeroCarousel() {
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      let nextIndex = activeIndex + 1;
      if (nextIndex >= HERO_ADVERTS.length) nextIndex = 0;
      scrollRef.current?.scrollTo({ x: nextIndex * (width - 40), animated: true });
      setActiveIndex(nextIndex);
    }, 4000);
    return () => clearInterval(timer);
  }, [activeIndex]);

  return (
    <View style={styles.heroCarouselWrapper}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / (width - 40));
          setActiveIndex(index);
        }}
        contentContainerStyle={{ paddingRight: spacing.xl }} // Allow last item to align
      >
        {HERO_ADVERTS.map((ad, index) => (
          <View key={ad.id} style={[styles.heroCard, { backgroundColor: ad.color, marginLeft: index === 0 ? spacing.xl : spacing.md }]}>
            <View style={styles.heroContent}>
              <Text variant="titleLarge" color="surface" style={{ fontWeight: "900", marginBottom: 4 }}>{ad.title}</Text>
              <Text variant="bodySmall" style={{ color: "rgba(255,255,255,0.8)", marginBottom: spacing.md }}>{ad.subtitle}</Text>
              <Pressable style={styles.heroBtn}>
                <Text variant="labelSmall" color="onSurface" style={{ fontWeight: "bold" }}>Book now</Text>
              </Pressable>
            </View>
            <Image source={{ uri: ad.image }} style={styles.heroImage} />
          </View>
        ))}
      </ScrollView>
      <View style={styles.pagination}>
        {HERO_ADVERTS.map((_, i) => (
          <View key={i} style={[styles.dot, activeIndex === i && styles.activeDot]} />
        ))}
      </View>
    </View>
  );
}

function ExploreProCard({ pro, onPress }: { pro: any; onPress: (id: string) => void }) {
  const scale = useSharedValue(1);
  return (
    <AnimatedPressable
      style={[styles.exploreProCard, useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress(pro._id);
      }}
      onPressIn={() => (scale.value = withSpring(0.95))}
      onPressOut={() => (scale.value = withSpring(1))}
    >
      <View style={styles.exploreAvatarWrapper}>
        <MaterialIcons name="person" size={40} color={colors.outline} />
        <View style={styles.exploreRatingBadge}>
          <Text style={{ fontSize: 9, fontWeight: "bold", color: "#FFF" }}>{pro.rating || "5.0"}</Text>
        </View>
      </View>
      <Text variant="labelMedium" color="onSurface" numberOfLines={1} style={{ fontWeight: "bold", marginTop: spacing.sm, textAlign: "center" }}>
        {pro.fullName?.split(" ")[0] || "Pro"}
      </Text>
      <Text variant="labelSmall" color="onSurfaceVariant" numberOfLines={1} style={{ textAlign: "center" }}>
        {pro.categoryTitle || "Service"}
      </Text>
    </AnimatedPressable>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { location, loading: locationLoading, saveLocation } = useLocation();
  const { isAuthenticated } = useConvexAuth();
  const currentUser = useQuery(api.users.getCurrentUser);
  const updateLocation = useMutation(api.users.updateLocation);
  const [refreshing, setRefreshing] = useState(false);
  const categories = useQuery(api.services.getCategories);
  const unreadCount = useQuery(api.notifications.getUnreadCount);

  // --- Filters State ---
  const [filterVisible, setFilterVisible] = useState(false);
  const [maxDistance, setMaxDistance] = useState<number | null>(null);
  const [minRating, setMinRating] = useState<number | null>(null);

  // Fetch Pros
  const feedPros = useQuery(
    maxDistance && location?.latitude && location?.longitude
      ? api.services.getNearestPros
      : api.services.getTopPros,
    maxDistance && location?.latitude && location?.longitude
      ? { latitude: location.latitude, longitude: location.longitude, maxDistanceKm: maxDistance, limit: 10 }
      : { limit: 10 }
  );

  // Client-side filtering for rating
  const topPros = React.useMemo(() => {
    if (!feedPros) return undefined;
    return feedPros.filter(pro => {
      const rating = (pro as any).details?.rating ?? (pro as any).rating ?? 0;
      if (minRating && rating < minRating) return false;
      return true;
    });
  }, [feedPros, minRating]);

  const hasLocation = !!currentUser?.suburb || !!location?.address;
  const displayLocation = currentUser?.suburb
    ? `${currentUser.suburb}, ${currentUser.state || ""}`
    : location?.address || "";

  const handleLocationSelect = async (loc: LocationResult) => {
    // Save locally first so it persists immediately
    if (saveLocation) {
      await saveLocation({
        latitude: loc.latitude,
        longitude: loc.longitude,
        address: loc.display,
      });
    }

    if (!isAuthenticated || !currentUser) return;
    try {
      await updateLocation({ suburb: loc.suburb, state: loc.state, latitude: loc.latitude, longitude: loc.longitude });
    } catch {}
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 800));
    setRefreshing(false);
  }, []);

  if (currentUser === undefined || (!currentUser?.suburb && locationLoading)) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.surface }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!hasLocation) {
    return (
      <SafeAreaView style={styles.safeAreaLocationGate}>
        <View style={styles.locationGateTop}>
          <View style={styles.locationIconHero}>
            <MaterialIcons name="map" size={80} color={colors.surface} />
          </View>
          <Text variant="displaySmall" color="onPrimary" style={styles.locationGateTitle}>Where are you?</Text>
        </View>
        <View style={styles.locationGateBottom}>
          <LocationPicker value={displayLocation} onSelect={handleLocationSelect} placeholder="Set your location" />
        </View>
      </SafeAreaView>
    );
  }

  // Generate dynamic tags for categories to show off the design
  const getDynamicTag = (index: number) => {
    if (index === 0) return { label: "✨ Popular", color: "#FF3D00" };
    if (index === 2) return { label: "⚡️ Fast", color: "#00B0FF" };
    if (index === 5) return { label: "New", color: "#00C853" };
    return undefined;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* Header (Chowdeck Style) */}
        <View style={styles.header}>
          <Pressable style={styles.headerLeft} onPress={() => router.push("/(screens)/location")}>
            <MaterialIcons name="location-pin" size={20} color={colors.primary} />
            <Text variant="titleMedium" color="onSurface" style={{ fontWeight: "bold", marginLeft: 4 }}>
              {displayLocation.split(",")[0] || "Select Location"}
            </Text>
            <MaterialIcons name="keyboard-arrow-down" size={20} color={colors.onSurface} style={{ marginLeft: 2 }} />
          </Pressable>
          
          <View style={styles.headerRight}>
            <Pressable 
              style={[styles.filterBtn, (maxDistance || minRating) ? { backgroundColor: colors.primary } : undefined]} 
              onPress={() => setFilterVisible(true)}
            >
              <Text variant="labelMedium" style={{ fontWeight: "bold", marginRight: 4, color: (maxDistance || minRating) ? colors.onPrimary : colors.surface }}>
                {(maxDistance || minRating) ? "Filtered" : "Filter"}
              </Text>
              <MaterialIcons name="tune" size={16} color={(maxDistance || minRating) ? colors.onPrimary : colors.surface} />
            </Pressable>
            <Pressable style={styles.notifBtn} onPress={() => router.push("/(screens)/notifications")}>
              <Icons.Notification size={24} color={colors.onSurface} />
              {(unreadCount ?? 0) > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.badgeText}>{unreadCount}</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        {/* Search Bar */}
        <View style={{ paddingHorizontal: spacing.xl, paddingBottom: spacing.md, paddingTop: spacing.sm }}>
          <SearchBar 
            readonly={true} 
            placeholder="Search services or pros..." 
            onPress={() => router.push("/(screens)/search")}
          />
        </View>

        {/* Hero Advert Carousel */}
        <HeroCarousel />

        {/* Categories Grid */}
        <View style={styles.section}>
          <View style={[styles.sectionHeader, { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: spacing.sm }]}>
            <Text variant="titleLarge" color="onSurface" style={{ fontWeight: "900" }}>Services</Text>
            <Pressable onPress={() => router.push("/(screens)/categories")}>
              <Text variant="labelMedium" color="primary" style={{ fontWeight: "bold" }}>See all</Text>
            </Pressable>
          </View>

          {categories === undefined ? (
             <View style={styles.categoriesLoaderRow}>
               {[1, 2, 3, 4].map((i) => (
                 <Skeleton key={i} width={88} height={104} variant="rectangular" style={{ borderRadius: borderRadius.lg }} />
               ))}
             </View>
          ) : categories.length === 0 ? (
            <EmptyState illustration={require("../../assets/images/empty_search.png")} title="No services" description="Setting up catalog." />
          ) : (
            <View style={styles.categoriesGrid}>
              {categories.slice(0, 8).map((cat: any, index: number) => {
                const tagData = getDynamicTag(index);
                return (
                  <CategoryCard
                    key={cat._id}
                    id={cat._id}
                    name={cat.title}
                    iconUrl={cat.icon}
                    tag={tagData?.label}
                    tagColor={tagData?.color}
                    onPress={(id) => router.push(`/(screens)/category/${id}`)}
                  />
                );
              })}
            </View>
          )}
        </View>

        {/* Secondary Promo Banner */}
        <Pressable style={styles.secondaryPromo}>
          <View style={styles.promoIcon}>
            <MaterialIcons name="stars" size={24} color="#1E3A8A" />
          </View>
          <View style={{ flex: 1, paddingHorizontal: spacing.sm }}>
            <Text variant="bodyMedium" color="onSurface" style={{ fontWeight: "600", color: "#1E3A8A" }}>
              Subscribe to Plugg Plus for priority bookings
            </Text>
          </View>
          <View style={styles.promoArrow}>
            <MaterialIcons name="arrow-forward" size={16} color="#1E3A8A" />
          </View>
        </Pressable>

        {/* Explore Pros (Tall Pills) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="titleLarge" color="onSurface" style={{ fontWeight: "900" }}>Explore Pros</Text>
          </View>
          {topPros === undefined ? (
            <View style={styles.exploreLoaderRow}>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} width={90} height={130} variant="rectangular" style={{ borderRadius: 45 }} />
              ))}
            </View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.exploreList}>
              {topPros.map((pro: any) => (
                <ExploreProCard key={pro._id} pro={pro} onPress={(id) => router.push(`/(screens)/pro/${id}`)} />
              ))}
            </ScrollView>
          )}
        </View>

        {/* Featured Content (Full Bleed Image Carousel) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="titleLarge" color="onSurface" style={{ fontWeight: "900" }}>Featured 🌟</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredList}>
            <View style={styles.featuredCard}>
              <Image source={{ uri: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=600" }} style={styles.featuredImage} />
              <View style={styles.featuredOverlay}>
                <Text variant="titleLarge" color="surface" style={{ fontWeight: "bold" }}>Deep Cleaning Bundle</Text>
                <Text variant="bodyMedium" color="surface">Up to 30% off today</Text>
              </View>
            </View>
            <View style={styles.featuredCard}>
              <Image source={{ uri: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=600" }} style={styles.featuredImage} />
              <View style={styles.featuredOverlay}>
                <Text variant="titleLarge" color="surface" style={{ fontWeight: "bold" }}>AC Servicing</Text>
                <Text variant="bodyMedium" color="surface">Stay cool this summer</Text>
              </View>
            </View>
          </ScrollView>
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Filter Bottom Sheet */}
      <FilterBottomSheet
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        maxDistance={maxDistance}
        setMaxDistance={setMaxDistance}
        minRating={minRating}
        setMinRating={setMinRating}
        onApply={() => setFilterVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF", paddingTop: Platform.OS === "android" ? 40 : 0 },
  scrollContent: { paddingBottom: spacing.xxxl },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    backgroundColor: "#FFFFFF",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: 20,
  },
  notifBtn: { position: "relative" },
  notifBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: colors.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  badgeText: { color: "#FFFFFF", fontSize: 9, fontWeight: "900" },
  
  heroCarouselWrapper: { height: 160, marginBottom: spacing.xl },
  heroCard: {
    width: width - 40,
    height: 140,
    borderRadius: 24,
    padding: spacing.xl,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    overflow: "hidden",
  },
  heroContent: { flex: 1, zIndex: 2 },
  heroBtn: {
    backgroundColor: "#FFFFFF",
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
  },
  heroImage: {
    position: "absolute",
    right: -20,
    bottom: -20,
    width: 140,
    height: 140,
    opacity: 0.9,
    transform: [{ rotate: "-15deg" }]
  },
  pagination: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 8, gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.outlineVariant },
  activeDot: { width: 16, height: 6, backgroundColor: colors.primary },

  section: { marginBottom: spacing.xxxl },
  sectionHeader: { paddingHorizontal: spacing.xl, marginBottom: spacing.lg },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
    justifyContent: "space-between",
  },
  categoriesLoaderRow: { flexDirection: "row", gap: spacing.md, paddingHorizontal: spacing.xl },
  
  secondaryPromo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DBEAFE", // Light blue
    marginHorizontal: spacing.xl,
    padding: spacing.md,
    borderRadius: 20,
    marginBottom: spacing.xxxl,
  },
  promoIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#BFDBFE", justifyContent: "center", alignItems: "center" },
  promoArrow: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#FFFFFF", justifyContent: "center", alignItems: "center" },

  exploreList: { paddingHorizontal: spacing.xl, gap: spacing.md },
  exploreLoaderRow: { flexDirection: "row", gap: spacing.md, paddingHorizontal: spacing.xl },
  exploreProCard: {
    width: 80,
    alignItems: "center",
  },
  exploreAvatarWrapper: {
    width: 76,
    height: 96,
    borderRadius: 38, // Tall pill shape
    backgroundColor: colors.surfaceContainerHigh,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
  },
  exploreRatingBadge: {
    position: "absolute",
    bottom: -8,
    backgroundColor: "#FF3D00",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },

  featuredList: { paddingHorizontal: spacing.xl, gap: spacing.md },
  featuredCard: {
    width: width * 0.75,
    height: 200,
    borderRadius: 24,
    overflow: "hidden",
    position: "relative",
  },
  featuredImage: { width: "100%", height: "100%" },
  featuredOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    paddingTop: 40,
    backgroundColor: "transparent",
    // In a real app we'd use LinearGradient here for a dark scrim
  },

  safeAreaLocationGate: { flex: 1, backgroundColor: colors.primary },
  locationGateTop: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: spacing.xxl },
  locationIconHero: { width: 160, height: 160, borderRadius: 80, backgroundColor: "rgba(255,255,255,0.1)", justifyContent: "center", alignItems: "center", marginBottom: spacing.xxl },
  locationGateTitle: { fontWeight: "bold", textAlign: "center", marginBottom: spacing.sm },
  locationGateBottom: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: spacing.xl, paddingTop: spacing.xxxl, paddingBottom: spacing.xxl, alignItems: "center" },
});
