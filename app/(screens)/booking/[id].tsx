import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Platform, SafeAreaView, Pressable, KeyboardAvoidingView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { MaterialIcons } from "@expo/vector-icons";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Text } from "../../../components/ui/Text";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { colors, spacing, borderRadius } from "../../../lib/theme";
import { useLocation } from "../../../lib/useLocation";
import * as Haptics from "expo-haptics";

const generateDates = () => {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push({
      dateObj: d,
      dayName: i === 0 ? "Today" : i === 1 ? "Tmrw" : d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber: d.getDate(),
      value: i,
    });
  }
  return dates;
};

const DATES = generateDates();

const TIME_SLOTS = [
  { label: "09:00 AM", value: 9 * 3600000 },
  { label: "11:00 AM", value: 11 * 3600000 },
  { label: "01:00 PM", value: 13 * 3600000 },
  { label: "03:00 PM", value: 15 * 3600000 },
  { label: "05:00 PM", value: 17 * 3600000 },
];

export default function BookingScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { location } = useLocation();
  const { isAuthenticated } = useConvexAuth();
  const currentUser = useQuery(api.users.getCurrentUser);
  
  const proId = id as Id<"pros">;
  const pro = useQuery(api.services.getProById, { proId });
  const createOrder = useMutation(api.orders.createOrder);

  const [description, setDescription] = useState("");
  const [selectedDate, setSelectedDate] = useState<number | null>(0);
  const [selectedTime, setSelectedTime] = useState<number | null>(9 * 3600000);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleBooking = async () => {
    if (!description.trim()) {
      setError("Please describe what you need help with.");
      return;
    }
    if (selectedDate === null || selectedTime === null) {
      setError("Please select a date and time.");
      return;
    }

    const lat = location?.latitude || currentUser?.latitude;
    const lng = location?.longitude || currentUser?.longitude;

    if (!isAuthenticated) {
      setError("Session expired. Please log out from the Account tab and log back in.");
      return;
    }

    if (!lat || !lng) {
      setError("Please set a valid location first.");
      return;
    }

    // Calculate scheduled timestamp
    const scheduledAt = new Date();
    scheduledAt.setHours(0, 0, 0, 0); // Start of today
    scheduledAt.setTime(scheduledAt.getTime() + (selectedDate * 86400000) + selectedTime);

    setIsSubmitting(true);
    setError("");

    try {
      const orderId = await createOrder({
        proId,
        categoryId: pro!.categoryId,
        categoryName: pro!.categoryTitle,
        description,
        address: displayLocation,
        clientLat: lat,
        clientLng: lng,
        scheduledAt: scheduledAt.getTime(),
        amountNaira: pro!.basePriceNaira,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Navigate to Payment / Escrow screen
      router.push(`/(screens)/booking/payment?orderId=${orderId}&amount=${pro!.basePriceNaira}`);
    } catch (err: any) {
      setError(err.message || "Failed to create booking");
      setIsSubmitting(false);
    }
  };

  if (!pro) return null;

  const displayLocation = currentUser?.suburb
    ? `${currentUser.suburb}, ${currentUser.state || ""}`
    : location?.address || "No location selected";

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <MaterialIcons name="close" size={24} color={colors.onSurface} />
          </Pressable>
          <Text variant="titleMedium" style={{ fontWeight: "900" }}>Book {pro.fullName.split(" ")[0]}</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" bounces={true}>
          
          {/* Service Info */}
          <View style={styles.card}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryIcon}>
                <MaterialIcons name="build-circle" size={32} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium" style={{ fontWeight: "900" }}>{pro.categoryTitle}</Text>
                <Text variant="bodyMedium" color="onSurfaceVariant">{pro.businessName}</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text variant="titleMedium" style={{ fontWeight: "900", color: colors.primary }}>
                  ₦{pro.basePriceNaira.toLocaleString()}
                </Text>
                <Text variant="labelSmall" color="onSurfaceVariant">Base Price</Text>
              </View>
            </View>
          </View>

          {/* Task Description */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialIcons name="description" size={20} color={colors.primary} />
              <Text variant="titleMedium" style={styles.sectionTitle}>Task Description</Text>
            </View>
            <Input
              label=""
              placeholder="What exactly do you need help with?"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              style={{ minHeight: 80, textAlignVertical: "top", backgroundColor: "#F8F9FA", borderWidth: 0 }}
            />
          </View>

          {/* Schedule */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialIcons name="schedule" size={20} color={colors.primary} />
              <Text variant="titleMedium" style={styles.sectionTitle}>When?</Text>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateWheel}>
              {DATES.map((opt) => {
                const isSelected = selectedDate === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    style={[styles.dateCard, isSelected && styles.dateCardSelected]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setSelectedDate(opt.value);
                    }}
                  >
                    <Text variant="labelMedium" style={{ color: isSelected ? colors.onPrimary : colors.onSurfaceVariant, fontWeight: "600" }}>
                      {opt.dayName}
                    </Text>
                    <Text variant="headlineSmall" style={{ color: isSelected ? colors.onPrimary : colors.onSurface, fontWeight: "900", marginTop: 4 }}>
                      {opt.dayNumber}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.timeGrid}>
              {TIME_SLOTS.map((opt) => {
                const isSelected = selectedTime === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    style={[styles.timeChip, isSelected && styles.timeChipSelected]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setSelectedTime(opt.value);
                    }}
                  >
                    <Text variant="labelMedium" style={{ color: isSelected ? colors.onPrimary : colors.onSurface, fontWeight: isSelected ? "900" : "600" }}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Location Summary */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialIcons name="location-pin" size={20} color={colors.primary} />
              <Text variant="titleMedium" style={styles.sectionTitle}>Service Address</Text>
            </View>
            <View style={styles.locationBox}>
              <View style={{ flex: 1, paddingRight: spacing.md }}>
                <Text variant="bodyLarge" style={{ fontWeight: "600", color: colors.onSurface }}>{displayLocation}</Text>
              </View>
              <Pressable onPress={() => router.push("/(screens)/location")} style={styles.changeBtn}>
                <Text variant="labelMedium" color="primary" style={{ fontWeight: "900" }}>Change</Text>
              </Pressable>
            </View>
          </View>

          {error ? <Text color="error" style={{ textAlign: "center", marginTop: spacing.md, fontWeight: "bold" }}>{error}</Text> : null}

          <View style={{ height: 40 }} />
        </ScrollView>

        <View style={styles.footer}>
          <Button label="Confirm Booking" onPress={handleBooking} loading={isSubmitting} />
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7", // Light grey background like Chowdeck
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingTop: Platform.OS === "android" ? 40 : spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  backBtn: {
    padding: spacing.sm,
    backgroundColor: "#F8F9FA",
    borderRadius: 20,
  },
  scrollContent: {
    padding: spacing.xl,
    paddingBottom: 140, // Space for the floating bottom bar
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  summaryIcon: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: colors.primaryContainer,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  sectionTitle: {
    fontWeight: "900",
  },
  dateWheel: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  dateCard: {
    width: 64,
    height: 80,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dateCardSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  timeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  timeChip: {
    flex: 1,
    minWidth: "30%",
    paddingVertical: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  timeChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  locationBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8F9FA",
    padding: spacing.lg,
    borderRadius: 20,
  },
  changeBtn: {
    backgroundColor: colors.primaryContainer,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.xl,
    paddingBottom: Platform.OS === "ios" ? 34 : spacing.xl,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 16,
  },
});
