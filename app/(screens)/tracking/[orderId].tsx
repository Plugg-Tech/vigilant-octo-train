import React, { useMemo, useRef, useEffect, useState } from "react";
import { View, StyleSheet, TouchableOpacity, Dimensions, ActivityIndicator, Platform, SafeAreaView, Pressable } from "react-native";
import MapView, { Marker, Polyline, AnimatedRegion } from "react-native-maps";
import { useLocalSearchParams, useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, FadeInDown, withSequence } from "react-native-reanimated";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Text } from "../../../components/ui/Text";
import { colors, spacing, borderRadius } from "../../../lib/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function TrackingScreen() {
  const { orderId } = useLocalSearchParams();
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);
  
  // Custom Snap Points to let Map show through
  const snapPoints = useMemo(() => ["20%", "45%", "85%"], []);

  const trackingData = useQuery(api.tracking.getOrderTracking, {
    orderId: orderId as Id<"orders">
  });

  const order = trackingData?.order;
  const proProfile = trackingData?.proProfile;
  const proLocation = trackingData?.proLocation;
  const trackingHistory = trackingData?.trackingHistory;
  const statusSteps = trackingData?.statusSteps;

  // Smooth Marker Region for Uber-style movement
  const [proCoordinate] = useState(new AnimatedRegion({
    latitude: 0,
    longitude: 0,
    latitudeDelta: 0,
    longitudeDelta: 0,
  }));

  // Update Animated Marker Coordinates
  useEffect(() => {
    if (proLocation?.latitude && proLocation?.longitude) {
      if ((proCoordinate as any).latitude === 0) {
        proCoordinate.setValue({
          latitude: proLocation.latitude,
          longitude: proLocation.longitude,
          latitudeDelta: 0,
          longitudeDelta: 0,
        });
      } else {
        proCoordinate.timing({
          latitude: proLocation.latitude,
          longitude: proLocation.longitude,
          duration: 1500,
          useNativeDriver: false,
        } as any).start();
      }
    }
  }, [proLocation?.latitude, proLocation?.longitude]);

  // Pulse animation for the "LIVE" dot
  const pulseValue = useSharedValue(1);
  useEffect(() => {
    pulseValue.value = withRepeat(
      withSequence(withTiming(0.4, { duration: 800 }), withTiming(1, { duration: 800 })),
      -1,
      true
    );
  }, []);
  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseValue.value,
  }));

  // Auto-fit Map to Coordinates
  const fitMapToParticipants = () => {
    if (order?.clientLat && order?.clientLng && proLocation?.latitude && proLocation?.longitude) {
      mapRef.current?.fitToCoordinates(
        [
          { latitude: order.clientLat, longitude: order.clientLng },
          { latitude: proLocation.latitude, longitude: proLocation.longitude }
        ],
        { edgePadding: { top: 120, right: 60, bottom: 400, left: 60 }, animated: true }
      );
    }
  };

  // Run auto-fit on initial load or substantial changes
  useEffect(() => {
    // Slight delay to ensure map layout is ready
    const timer = setTimeout(fitMapToParticipants, 800);
    return () => clearTimeout(timer);
  }, [proLocation?.latitude, proLocation?.longitude, order?.clientLat]);

  const getETA = (status: string) => {
    switch (status) {
      case "pending": return "Waiting for Pro";
      case "accepted": return "Pro Assigned";
      case "in_progress": return "Arriving in ~15 mins";
      case "completed": return "Delivered";
      case "cancelled": return "Cancelled";
      default: return "Connecting...";
    }
  };

  if (!trackingData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text variant="bodyMedium" color="textSecondary" style={{ marginTop: spacing.md }}>
          Connecting to live tracker...
        </Text>
      </View>
    );
  }

  // Initialize Map
  const initialRegion = {
    latitude: order?.clientLat || 6.5244,
    longitude: order?.clientLng || 3.3792,
    latitudeDelta: 0.0522,
    longitudeDelta: 0.0221,
  };

  const routeCoords = trackingHistory
    ?.filter((t: any) => t.latitude && t.longitude)
    .reverse()
    .map((t: any) => ({
      latitude: t.latitude,
      longitude: t.longitude,
    })) || [];

  // Extract PIN from order ID (last 4 characters, upper cased for neatness)
  const servicePin = order?._id ? order._id.slice(-4).toUpperCase() : "----";

  return (
    <GestureHandlerRootView style={styles.container}>
      
      {/* 🗺️ Interactive Map underneath it all */}
      <MapView 
        ref={mapRef}
        style={styles.map} 
        initialRegion={initialRegion} 
        showsUserLocation={false}
      >
        {/* Destination Marker */}
        {order && (
          <Marker coordinate={{ latitude: order.clientLat, longitude: order.clientLng }}>
            <View style={styles.jobMarker}>
               <View style={styles.jobMarkerInner}>
                  <MaterialIcons name="home" size={20} color={colors.onPrimary} />
               </View>
            </View>
          </Marker>
        )}

        {/* Route Line */}
        {routeCoords.length > 1 && (
          <Polyline
            coordinates={routeCoords}
            strokeColor={colors.primary}
            strokeWidth={4}
            lineDashPattern={[0]}
          />
        )}

        {/* 🚗 Smooth Animated Pro Marker */}
        {proLocation?.latitude && proLocation?.longitude && (
          <Marker.Animated coordinate={proCoordinate as any}>
            <View style={styles.proMarker}>
               <MaterialIcons name="two-wheeler" size={28} color={colors.primary} />
            </View>
          </Marker.Animated>
        )}
      </MapView>

      {/* 🌤️ Floating Glass Cockpit Header */}
      <SafeAreaView style={styles.headerSafeArea} pointerEvents="box-none">
        <View style={styles.glassHeader}>
          <TouchableOpacity 
            style={styles.iconBtn} 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
          >
            <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
          </TouchableOpacity>
          
          <View style={styles.liveStatusPill}>
             <Animated.View style={[styles.livePulseDot, pulseStyle]} />
             <Text variant="labelMedium" style={{ fontWeight: "bold", color: colors.onSurface }}>
               {getETA(order?.status || "")}
             </Text>
          </View>
          
          <TouchableOpacity style={styles.iconBtn} onPress={fitMapToParticipants}>
            <MaterialIcons name="my-location" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* 📱 Pro Command Center (Bottom Sheet) */}
      <BottomSheet
        ref={bottomSheetRef}
        index={1} 
        snapPoints={snapPoints}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ backgroundColor: colors.outlineVariant, width: 48, height: 6 }}
        backgroundStyle={styles.bottomSheetBackground}
      >
        <BottomSheetScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
          
          {/* Pro Identity Card */}
          {proProfile && (
            <Animated.View entering={FadeInDown.springify().damping(18)} style={styles.proIdentityCard}>
              <View style={styles.proAvatarWrapper}>
                <MaterialIcons name="person" size={32} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="titleLarge" style={{ fontWeight: "900" }}>
                  {proProfile.fullName || "Professional"}
                </Text>
                <Text variant="bodySmall" color="onSurfaceVariant">
                  {order?.categoryName} • ⭐️ 4.9
                </Text>
              </View>
              <View style={styles.proActions}>
                <TouchableOpacity style={styles.actionPillBtn} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                  <MaterialIcons name="call" size={20} color={colors.onPrimary} />
                  <Text variant="labelMedium" color="onPrimary" style={{ fontWeight: "bold" }}>Call</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}

          {/* Security PIN Pass */}
          <Animated.View entering={FadeInDown.springify().damping(18).delay(100)} style={styles.securityPass}>
             <View style={styles.securityPassHeader}>
               <MaterialIcons name="verified-user" size={18} color="#4caf50" />
               <Text variant="labelMedium" color="onSurfaceVariant" style={{ fontWeight: "bold", marginLeft: 6 }}>
                 SERVICE PIN
               </Text>
             </View>
             <Text variant="bodySmall" color="onSurfaceVariant" style={{ marginBottom: spacing.md }}>
               Share this code with your Pro to start the job.
             </Text>
             <View style={styles.pinBoxes}>
               {servicePin.split("").map((char, index) => (
                 <View key={index} style={styles.pinBox}>
                   <Text variant="headlineMedium" style={{ fontWeight: "900", color: colors.onSurface }}>{char}</Text>
                 </View>
               ))}
             </View>
          </Animated.View>

          {/* Job Details Card */}
          <Animated.View entering={FadeInDown.springify().damping(18).delay(150)} style={styles.detailsCard}>
             <View style={styles.detailRow}>
               <View style={styles.detailIconBox}><MaterialIcons name="location-on" size={20} color={colors.primary} /></View>
               <View style={{ flex: 1 }}>
                 <Text variant="labelMedium" color="outline">Address</Text>
                 <Text variant="bodyMedium" color="onSurface" style={{ marginTop: 2 }}>{order?.address || "Service Location (See Map)"}</Text>
               </View>
             </View>
             <View style={styles.detailDivider} />
             <View style={styles.detailRow}>
               <View style={styles.detailIconBox}><MaterialIcons name="receipt" size={20} color={colors.primary} /></View>
               <View style={{ flex: 1 }}>
                 <Text variant="labelMedium" color="outline">Order Summary</Text>
                 <Text variant="bodyMedium" color="onSurface" style={{ marginTop: 2, fontWeight: "bold" }}>₦{order?.amountNaira?.toLocaleString()} Total</Text>
               </View>
             </View>
          </Animated.View>

          {/* Dynamic Timeline */}
          <Animated.View entering={FadeInDown.springify().damping(18).delay(200)} style={styles.timelineContainer}>
            <Text variant="titleMedium" style={{ fontWeight: "bold", marginBottom: spacing.lg }}>Timeline</Text>
            {statusSteps?.map((step: any, index: number) => (
              <View key={step.key} style={styles.timelineRow}>
                <View style={styles.timelineGraphic}>
                  <View style={[
                    styles.timelineDot, 
                    step.done && styles.timelineDotDone, 
                    step.current && styles.timelineDotCurrent
                  ]}>
                    <MaterialIcons 
                      name={step.done ? "check" : (step.current ? "sync" : "circle")} 
                      size={14} 
                      color={step.done ? colors.onPrimary : colors.outlineVariant} 
                    />
                  </View>
                  {index < statusSteps.length - 1 && (
                    <View style={[styles.timelineLine, step.done && styles.timelineLineDone]} />
                  )}
                </View>
                <View style={styles.timelineContent}>
                  <Text variant="titleMedium" style={{ fontWeight: step.current || step.done ? "bold" : "normal" }} color={step.done || step.current ? "onSurface" : "outline"}>
                    {step.label}
                  </Text>
                  {step.current && (
                    <Text variant="bodySmall" color="primary" style={{ marginTop: 2, fontWeight: "500" }}>
                      Happening Now
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </Animated.View>
          
          <View style={{ height: 40 }} />
        </BottomSheetScrollView>
      </BottomSheet>

    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.surface },
  map: { ...StyleSheet.absoluteFillObject },
  
  // Custom Markers
  jobMarker: {
    backgroundColor: colors.surface,
    padding: 6,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  jobMarkerInner: {
    backgroundColor: colors.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center"
  },
  proMarker: {
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.md,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },

  // Floating Header
  headerSafeArea: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingTop: Platform.OS === 'android' ? 40 : 0
  },
  glassHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    marginTop: spacing.sm,
  },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceContainerLowest,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant
  },
  liveStatusPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    gap: spacing.sm
  },
  livePulseDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary
  },

  // Bottom Sheet
  bottomSheetBackground: {
    borderRadius: 32,
    backgroundColor: colors.surface,
  },
  sheetContent: { 
    paddingHorizontal: spacing.xl, 
    paddingVertical: spacing.md 
  },

  // Pro Identity
  proIdentityCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.xl,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  proAvatarWrapper: { 
    width: 64, 
    height: 64, 
    borderRadius: 32, 
    backgroundColor: colors.primaryContainer, 
    justifyContent: "center", 
    alignItems: "center" 
  },
  proActions: { flexDirection: "row" },
  actionPillBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: spacing.xs
  },

  // Security Pass
  securityPass: {
    backgroundColor: "#F8F9FA",
    borderWidth: 2,
    borderColor: colors.outlineVariant,
    borderStyle: "dashed",
    borderRadius: 24,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    alignItems: "center"
  },
  securityPassHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  pinBoxes: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  pinBox: {
    width: 56,
    height: 64,
    backgroundColor: colors.surface,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  // Details Card
  detailsCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    marginBottom: spacing.xl,
    padding: spacing.xl,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  detailIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryContainer,
    justifyContent: "center",
    alignItems: "center"
  },
  detailDivider: {
    height: 1.5,
    backgroundColor: colors.outlineVariant,
    marginVertical: spacing.md
  },

  // Timeline
  timelineContainer: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    padding: spacing.xl,
  },
  timelineRow: { flexDirection: "row", alignItems: "flex-start", minHeight: 60 },
  timelineGraphic: { alignItems: "center", width: 40 },
  timelineDot: { 
    width: 28, height: 28, borderRadius: 14, 
    backgroundColor: colors.surfaceContainerHigh, 
    justifyContent: "center", alignItems: "center", zIndex: 2 
  },
  timelineDotDone: { backgroundColor: colors.primary },
  timelineDotCurrent: { backgroundColor: colors.surface, borderWidth: 3, borderColor: colors.primary },
  timelineLine: { width: 3, flex: 1, backgroundColor: colors.surfaceContainerHigh, marginTop: -4, marginBottom: -4, zIndex: 1 },
  timelineLineDone: { backgroundColor: colors.primary },
  timelineContent: { flex: 1, paddingTop: 4, paddingLeft: spacing.md },
});
