import React, { useMemo, useRef, useEffect, useState } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, ActivityIndicator, Alert, Linking, Share, Pressable, TextInput, Modal, KeyboardAvoidingView } from "react-native";
import MapView, { Marker, Polyline, AnimatedRegion } from "react-native-maps";
import { useLocalSearchParams, useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { useQuery, useMutation } from "convex/react";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, FadeInDown, withSequence, FadeInUp, Layout } from "react-native-reanimated";
import * as Notifications from "expo-notifications";
import { Image } from "expo-image";

import { customMapStyle } from "./mapStyle";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Text } from "../../../components/ui/Text";
import { Button } from "../../../components/ui/Button";
import { PlugIcon } from "../../../components/ui/PluggLogo";
import { colors, spacing, borderRadius } from "../../../lib/theme";

// Configure notifications for local push
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function getDistanceFromLatLonInM(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3;
  const dLat = (lat2 - lat1) * (Math.PI / 180);  
  const dLon = (lon2 - lon1) * (Math.PI / 180); 
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
  return R * c; 
}

export default function UnifiedOrderScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const order = useQuery(api.orders.getOrderById, { orderId: id as Id<"orders"> });
  const trackingData = useQuery(api.tracking.getOrderTracking, { orderId: id as Id<"orders"> });
  const updateStatus = useMutation(api.orders.updateOrderStatus);

  const currentUser = useQuery(api.users.getCurrentUser);
  const isPro = order?.proProfile?._id === currentUser?._id;
  const isClient = order?.clientProfile?._id === currentUser?._id;

  const proLocation = trackingData?.proLocation;
  const trackingHistory = trackingData?.trackingHistory;
  const statusSteps = trackingData?.statusSteps;
  
  const conversations = useQuery(api.chat.getConversations);
  const orderConversation = conversations?.find((c: any) => c.conversation?.orderId === order?._id);

  // Map Refs & State
  const mapRef = useRef<MapView>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["30%", "60%", "90%"], []);
  
  const [proCoordinate] = useState(new AnimatedRegion({
    latitude: 0, longitude: 0, latitudeDelta: 0, longitudeDelta: 0,
  }));

  // Notifications State
  const [notifiedNearby, setNotifiedNearby] = useState(false);
  const [notifiedArrived, setNotifiedArrived] = useState(false);

  // Pro PIN State
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [enteredPin, setEnteredPin] = useState("");

  const servicePin = order?._id ? order._id.slice(-4).toUpperCase() : "----";
  const isActive = order && ["pending", "accepted", "in_progress"].includes(order.status);
  const targetProfile = isClient ? order?.proProfile : order?.clientProfile;

  // Self-hosted Augani/atlas routing state
  const [computedRoute, setComputedRoute] = useState<{ latitude: number; longitude: number }[]>([]);

  useEffect(() => {
    if (isActive && proLocation?.latitude && proLocation?.longitude && order?.clientLat && order?.clientLng) {
      const fetchRoute = async () => {
        try {
          const response = await fetch("https://plugg-atlas-map.onrender.com/v1/route", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              origin: { lat: proLocation.latitude, lon: proLocation.longitude },
              destination: { lat: order.clientLat, lon: order.clientLng },
              profile: "motorcycle"
            })
          });
          const data = await response.json();
          let coords: { latitude: number; longitude: number }[] = [];
          
          if (Array.isArray(data.coordinates)) {
            coords = data.coordinates.map((c: any) => ({ latitude: c[1], longitude: c[0] }));
          } else if (data.routes && data.routes[0]?.geometry?.coordinates) {
            coords = data.routes[0].geometry.coordinates.map((c: any) => ({ latitude: c[1], longitude: c[0] }));
          } else if (data.points) {
            coords = data.points.map((p: any) => ({ latitude: p.lat, longitude: p.lon }));
          }
          
          if (coords.length > 0) {
            setComputedRoute(coords);
          } else {
            setComputedRoute([]);
          }
        } catch (error) {
          console.log("Atlas self-hosted routing failed, falling back to straight line:", error);
          setComputedRoute([]);
        }
      };
      fetchRoute();
    } else {
      setComputedRoute([]);
    }
  }, [proLocation?.latitude, proLocation?.longitude, order?.clientLat, order?.clientLng, isActive]);

  useEffect(() => {
    if (isActive && proLocation?.latitude && proLocation?.longitude) {
      if ((proCoordinate as any).latitude === 0) {
        proCoordinate.setValue({
          latitude: proLocation.latitude,
          longitude: proLocation.longitude,
          latitudeDelta: 0,
          longitudeDelta: 0,
        });
      } else {
        proCoordinate.timing({
          latitude: proLocation.latitude, longitude: proLocation.longitude,
          duration: 1500, useNativeDriver: false,
        } as any).start();
      }

      // Notifications logic
      if (isClient && order?.clientLat && order?.clientLng) {
        const dist = getDistanceFromLatLonInM(order.clientLat, order.clientLng, proLocation.latitude, proLocation.longitude);
        if (dist < 1000 && !notifiedNearby) {
          Notifications.scheduleNotificationAsync({
            content: { title: "Pro Nearby! 🛵", body: "Your Pro is less than 1km away." },
            trigger: null,
          });
          setNotifiedNearby(true);
        }
        if (dist < 50 && !notifiedArrived) {
          Notifications.scheduleNotificationAsync({
            content: { title: "Pro Arrived! 📍", body: `Your Service PIN is ${servicePin}. Share it to start the job.` },
            trigger: null,
          });
          setNotifiedArrived(true);
        }
      }
    }
  }, [proLocation?.latitude, proLocation?.longitude]);

  const fitMapToParticipants = () => {
    if (order?.clientLat && order?.clientLng && proLocation?.latitude && proLocation?.longitude) {
      mapRef.current?.fitToCoordinates(
        [
          { latitude: order.clientLat, longitude: order.clientLng },
          { latitude: proLocation.latitude, longitude: proLocation.longitude }
        ],
        { edgePadding: { top: 350, right: 60, bottom: 400, left: 60 }, animated: true }
      );
    }
  };

  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(fitMapToParticipants, 800);
      return () => clearTimeout(timer);
    }
  }, [proLocation?.latitude, proLocation?.longitude, order?.clientLat, isActive]);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Track my Plugg service appointment with ${targetProfile?.fullName || "a Pro"}!`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const handleCall = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      "Call " + (targetProfile?.fullName || "User"),
      "How would you like to call?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "In-App Call (Free)", 
          onPress: () => router.push({
            pathname: "/(screens)/call/[id]",
            params: { id: targetProfile?._id || "unknown", name: targetProfile?.fullName || "User", avatar: (targetProfile as any)?.avatarUrl || "" }
          })
        },
        { 
          text: "Phone Dialer", 
          onPress: () => {
            if (targetProfile?.phone) Linking.openURL(`tel:${targetProfile.phone}`);
            else Alert.alert("No Phone Number", "This user hasn't provided a phone number.");
          } 
        }
      ]
    );
  };

  const completeJobWithPin = () => {
    if (enteredPin.toUpperCase() === servicePin) {
      setPinModalVisible(false);
      updateStatus({ orderId: id as Id<"orders">, status: "completed" });
    } else {
      Alert.alert("Invalid PIN", "The PIN provided is incorrect. Please ask the client.");
    }
  };

  const getETA = (status: string) => {
    switch (status) {
      case "pending": return "Waiting for Pro assignment";
      case "accepted": return "Pro assigned. Preparing to move";
      case "in_progress": return "Pro is on their way to your location";
      case "completed": return "Service Completed";
      case "cancelled": return "Service Cancelled";
      default: return "Connecting...";
    }
  };

  if (!order || !trackingData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // ----------------------------------------------------
  // INACTIVE ORDER (Completed / Cancelled) - Receipt UI
  // ----------------------------------------------------
  if (!isActive) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
        <View style={styles.simpleHeader}>
          <TouchableOpacity onPress={() => router.back()} style={{ padding: spacing.sm }}>
            <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
          </TouchableOpacity>
          <Text variant="titleMedium" style={{ fontWeight: "bold" }}>Booking Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <ScrollView contentContainerStyle={{ padding: spacing.xl }}>
          <View style={[styles.receiptCard, { borderColor: order.status === "completed" ? "#4caf50" : colors.error }]}>
            <View style={styles.receiptIconBox}>
               <MaterialIcons name={order.status === "completed" ? "check-circle" : "cancel"} size={32} color={order.status === "completed" ? "#4caf50" : colors.error} />
            </View>
            <Text variant="titleLarge" style={{ textAlign: "center", fontWeight: "bold", marginTop: spacing.md }}>
              {order.status === "completed" ? "Service Completed" : "Service Cancelled"}
            </Text>
            <Text variant="bodyMedium" color="outline" style={{ textAlign: "center", marginTop: 4, marginBottom: spacing.xl }}>
              {new Date(order.updatedAt).toLocaleString()}
            </Text>
            
            <View style={styles.receiptSolidLine} />
            
            <View style={styles.receiptRow}>
               <Text variant="labelMedium" color="outline">Service</Text>
               <Text variant="bodyMedium" style={{ fontWeight: "bold" }}>{order.categoryName}</Text>
            </View>
            <View style={styles.receiptRow}>
               <Text variant="labelMedium" color="outline">Location</Text>
               <Text variant="bodyMedium" style={{ fontWeight: "bold", flex: 1, textAlign: "right" }}>{order.address}</Text>
            </View>
            
            <View style={styles.receiptSolidLine} />
            
            <View style={styles.receiptTotalRow}>
              <Text variant="titleMedium" color="onSurfaceVariant">Total Paid</Text>
              <Text variant="displaySmall" color="primary" style={{ fontWeight: "bold" }}>
                ₦{order.amountNaira?.toLocaleString()}
              </Text>
            </View>
          </View>
          
          {(isClient || isPro) && order.status === "completed" && !order.review && (
            <Button label="Rate This Service" onPress={() => router.push(`/(screens)/review/${order._id}` as any)} />
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ----------------------------------------------------
  // ACTIVE ORDER - Chowdeck Style Tracking UI
  // ----------------------------------------------------
  const initialRegion = {
    latitude: order.clientLat || 6.5244,
    longitude: order.clientLng || 3.3792,
    latitudeDelta: 0.0522,
    longitudeDelta: 0.0221,
  };
  const routeCoords = trackingHistory?.filter((t: any) => t.latitude && t.longitude).reverse().map((t: any) => ({ latitude: t.latitude, longitude: t.longitude })) || [];
  const activeStepIndex = statusSteps?.findIndex((s: any) => s.current) ?? 0;

  return (
    <GestureHandlerRootView style={styles.container}>
      
      {/* MAP UNDERNEATH */}
      <View style={styles.mapContainer}>
        <MapView ref={mapRef} style={styles.map} initialRegion={initialRegion} showsUserLocation={false} customMapStyle={customMapStyle}>
          {order.clientLat && order.clientLng && (
            <Marker coordinate={{ latitude: order.clientLat, longitude: order.clientLng }}>
              <View style={styles.markerContainer}>
                <View style={styles.greenCircleMarker}>
                  <MaterialIcons name="home" size={24} color="#FFFFFF" />
                </View>
              </View>
            </Marker>
          )}
          {routeCoords.length > 1 && (
            <Polyline coordinates={routeCoords} strokeColor={colors.primary} strokeWidth={4} lineDashPattern={[0]} />
          )}
          {order.clientLat && order.clientLng && proLocation?.latitude && proLocation?.longitude && (
            <Polyline 
               coordinates={
                 computedRoute.length > 0 
                   ? computedRoute 
                   : [
                       { latitude: proLocation.latitude, longitude: proLocation.longitude },
                       { latitude: order.clientLat, longitude: order.clientLng }
                     ]
               } 
               strokeColor={colors.primary} 
               strokeWidth={4} 
               lineDashPattern={computedRoute.length > 0 ? [0] : [5, 5]} 
            />
          )}
          {proLocation?.latitude && proLocation?.longitude && (
            <Marker.Animated coordinate={proCoordinate as any}>
              <View style={styles.markerContainer}>
                <View style={styles.greenCircleMarker}>
                  <PlugIcon size={22} />
                </View>
              </View>
            </Marker.Animated>
          )}
        </MapView>
      </View>

      {/* TOP WHITE HEADER (CHOWDECK STYLE) */}
      <View style={styles.topHeader}>
        <SafeAreaView>
          {/* Top Navbar */}
          <View style={styles.topNavbar}>
            <TouchableOpacity onPress={() => router.back()} style={styles.circleBtn}>
              <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
            </TouchableOpacity>
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <TouchableOpacity style={styles.pillBtn} onPress={() => router.push("/(screens)/support")}>
                <Text variant="labelMedium" color="primary" style={{ fontWeight: "bold" }}>NEED HELP?</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleShare} style={styles.circleBtn}>
                <MaterialIcons name="share" size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Welcome & Status Text */}
          <View style={styles.headerBody}>
            <View style={{ flex: 1, paddingRight: spacing.md }}>
              <Text variant="titleLarge" style={{ fontWeight: "normal", marginBottom: 4 }}>
                {isClient ? `Hi ${currentUser?.fullName?.split(" ")[0] || "User"},` : "Job Active,"}
              </Text>
              <Text variant="bodyLarge" color="onSurface" style={{ fontWeight: "500", lineHeight: 22 }}>
                {getETA(order.status)}
              </Text>
            </View>
            <Image source={require("../../../assets/images/toolkit.png")} style={{ width: 80, height: 80 }} contentFit="contain" />
          </View>

          {/* Segmented Progress Bar */}
          <View style={styles.progressContainer}>
            {[0, 1, 2, 3].map((step) => (
              <View key={step} style={[styles.progressSegment, { backgroundColor: step <= activeStepIndex ? colors.primary : colors.surfaceContainerHigh }]} />
            ))}
          </View>
          
          <Text variant="labelMedium" color="outline" style={{ marginTop: spacing.sm }}>
            {new Date(order.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {statusSteps?.find((s:any)=>s.current)?.label || "In Progress"}
          </Text>

          {/* Floating Target Card */}
          <View style={styles.floatingCard}>
            <View style={styles.floatingAvatar}>
              <MaterialIcons name="person" size={28} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleMedium" style={{ fontWeight: "900", textTransform: "uppercase" }}>
                {targetProfile?.fullName || "User"}
              </Text>
              <Text variant="bodySmall" color="outline">{isClient ? "Your Pro" : "Your Client"}</Text>
            </View>
            <TouchableOpacity style={styles.callPill} onPress={handleCall}>
              <Text variant="labelMedium" color="primary" style={{ fontWeight: "bold" }}>CALL {isClient ? "PRO" : "CLIENT"}</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {/* BOTTOM SHEET (DRAGGABLE) */}
      <BottomSheet
        ref={bottomSheetRef}
        index={1} 
        snapPoints={snapPoints}
        enablePanDownToClose={false}
        handleIndicatorStyle={{ backgroundColor: colors.outlineVariant, width: 48, height: 6 }}
        backgroundStyle={{ backgroundColor: colors.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32 }}
      >
        <BottomSheetScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
          
          {/* PIN Section */}
          <View style={styles.pinSection}>
            <Text variant="labelMedium" color="outline" style={{ marginBottom: 4 }}>Service PIN</Text>
            <Text variant="titleMedium" style={{ fontWeight: "bold", marginBottom: spacing.md }}>
              {isClient ? "Share this code with your Pro" : "Enter this code from the Client"}
            </Text>
            {isClient ? (
              <View style={styles.pinBoxes}>
                {servicePin.split("").map((char, index) => (
                  <View key={index} style={styles.pinBox}>
                    <Text variant="headlineMedium" style={{ fontWeight: "900", color: colors.primary }}>{char}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <View>
                {order.status === "in_progress" ? (
                  <Button label="Complete Job" onPress={() => setPinModalVisible(true)} />
                ) : (
                  <Button label="Start Job" onPress={() => updateStatus({ orderId: id as Id<"orders">, status: "in_progress" })} />
                )}
              </View>
            )}
          </View>

          <View style={styles.sheetDivider} />

          {/* Address Section */}
          <View style={styles.addressSection}>
             <Text variant="labelMedium" color="outline" style={{ marginBottom: 4 }}>Address</Text>
             <View style={{ flexDirection: "row", alignItems: "center" }}>
               <Text variant="bodyMedium" style={{ flex: 1, fontWeight: "500", lineHeight: 22 }}>
                 {order.address}
               </Text>
             </View>
          </View>

          <View style={styles.sheetDivider} />

          {/* Timeline Accordion */}
          <View style={styles.accordionSection}>
             <Text variant="titleMedium" style={{ fontWeight: "bold", marginBottom: spacing.lg }}>Service Timeline</Text>
             {statusSteps?.map((step: any, index: number) => (
              <View key={step.key} style={styles.timelineRow}>
                <View style={styles.timelineGraphic}>
                  <View style={[styles.timelineDot, step.done && styles.timelineDotDone, step.current && styles.timelineDotCurrent]}>
                    <MaterialIcons name={step.done ? "check" : (step.current ? "sync" : "circle")} size={14} color={step.done ? colors.onPrimary : colors.outlineVariant} />
                  </View>
                  {index < statusSteps.length - 1 && <View style={[styles.timelineLine, step.done && styles.timelineLineDone]} />}
                </View>
                <View style={styles.timelineContent}>
                  <Text variant="bodyLarge" style={{ fontWeight: step.current || step.done ? "500" : "normal" }} color={step.done || step.current ? "onSurface" : "outline"}>
                    {step.label}
                  </Text>
                </View>
              </View>
            ))}
          </View>
          
          <View style={styles.sheetDivider} />

          {/* Summary Accordion */}
          <View style={styles.accordionSection}>
            <Text variant="titleMedium" style={{ fontWeight: "bold", marginBottom: spacing.lg }}>Booking Summary</Text>
            <View style={styles.receiptRow}>
              <Text variant="bodyMedium" color="onSurface">{order.categoryName}</Text>
              <Text variant="bodyMedium" style={{ fontWeight: "bold" }}>₦{order.amountNaira?.toLocaleString()}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text variant="bodyMedium" color="outline">Service fee</Text>
              <Text variant="bodyMedium" color="outline">₦0</Text>
            </View>
            <View style={styles.receiptSolidLine} />
            <View style={styles.receiptRow}>
              <Text variant="titleMedium" style={{ fontWeight: "bold" }}>Total</Text>
              <Text variant="titleMedium" style={{ fontWeight: "bold" }}>₦{order.amountNaira?.toLocaleString()}</Text>
            </View>
          </View>

          <View style={{ height: 40 }} />
        </BottomSheetScrollView>
      </BottomSheet>

      {/* PRO PIN MODAL */}
      <Modal visible={pinModalVisible} transparent animationType="fade">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text variant="titleLarge" style={{ fontWeight: "bold" }}>Complete Job</Text>
              <TouchableOpacity onPress={() => setPinModalVisible(false)}><MaterialIcons name="close" size={24} color={colors.onSurface} /></TouchableOpacity>
            </View>
            <Text variant="bodyMedium" color="outline" style={{ marginBottom: spacing.xl }}>
              Ask the client for their 4-digit Service PIN to confirm completion.
            </Text>
            <TextInput
              style={styles.pinInput}
              value={enteredPin}
              onChangeText={setEnteredPin}
              placeholder="0000"
              keyboardType="number-pad"
              autoCapitalize="characters"
              maxLength={4}
            />
            <Button label="Verify & Complete" onPress={completeJobWithPin} disabled={enteredPin.length !== 4} style={{ marginTop: spacing.xl }} />
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  mapContainer: { flex: 1 },
  map: { ...StyleSheet.absoluteFillObject },
  
  // Header styles
  topHeader: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 10,
    position: "absolute", top: 0, left: 0, right: 0
  },
  topNavbar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: Platform.OS === "android" ? 40 : 10, marginBottom: spacing.lg },
  circleBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceContainerHigh, justifyContent: "center", alignItems: "center" },
  pillBtn: { paddingHorizontal: spacing.md, height: 40, borderRadius: 20, backgroundColor: colors.primaryContainer, justifyContent: "center", alignItems: "center" },
  headerBody: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.md },
  progressContainer: { flexDirection: "row", gap: 4, height: 6, width: "100%", marginTop: spacing.sm },
  progressSegment: { flex: 1, borderRadius: 3 },
  
  floatingCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 4,
  },
  floatingAvatar: { width: 44, height: 44, borderRadius: 12, backgroundColor: "#FFF3E0", justifyContent: "center", alignItems: "center" },
  callPill: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 20, backgroundColor: colors.primaryContainer },

  // Bottom Sheet
  sheetContent: { padding: spacing.xl },
  pinSection: { marginBottom: spacing.sm },
  pinBoxes: { flexDirection: "row", gap: spacing.md },
  pinBox: { flex: 1, height: 60, backgroundColor: colors.surfaceContainerLowest, borderRadius: 12, justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: colors.outlineVariant },
  sheetDivider: { height: 1, backgroundColor: colors.outlineVariant, marginVertical: spacing.xl },
  addressSection: {},
  accordionSection: {},
  
  // Timeline
  timelineRow: { flexDirection: "row", minHeight: 60 },
  timelineGraphic: { width: 30, alignItems: "center" },
  timelineDot: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.surfaceContainerHigh, justifyContent: "center", alignItems: "center", zIndex: 2 },
  timelineDotDone: { backgroundColor: colors.primary },
  timelineDotCurrent: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.surface },
  timelineLine: { flex: 1, width: 2, backgroundColor: colors.surfaceContainerHigh, marginVertical: -4, zIndex: 1 },
  timelineLineDone: { backgroundColor: colors.primary },
  timelineContent: { flex: 1, paddingLeft: spacing.md, paddingBottom: spacing.lg },

  // Markers
  markerContainer: {
    width: 64,
    height: 64,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  greenCircleMarker: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: spacing.xl },
  modalContent: { backgroundColor: colors.surface, padding: spacing.xl, borderRadius: 24, shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 24, elevation: 24 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm },
  pinInput: { backgroundColor: colors.surfaceContainerLowest, borderWidth: 2, borderColor: colors.primary, borderRadius: 16, padding: spacing.lg, fontSize: 32, fontWeight: "bold", textAlign: "center", letterSpacing: 16 },

  // Receipt
  simpleHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.md, paddingTop: Platform.OS === "android" ? 40 : 0, paddingBottom: spacing.md, borderBottomWidth: 1, borderColor: colors.outlineVariant },
  receiptCard: { backgroundColor: colors.surfaceContainerLowest, padding: spacing.xl, borderRadius: 24, borderWidth: 2, marginBottom: spacing.xl, alignItems: "center" },
  receiptIconBox: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.surface, justifyContent: "center", alignItems: "center", shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  receiptRow: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginBottom: spacing.md },
  receiptSolidLine: { height: 1, backgroundColor: colors.outlineVariant, width: "100%", marginVertical: spacing.lg },
  receiptTotalRow: { flexDirection: "row", justifyContent: "space-between", width: "100%", alignItems: "center" },
});
