import React, { useState } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, Platform, KeyboardAvoidingView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import Animated, { FadeInRight, FadeOutLeft, FadeInLeft, FadeOutRight, Layout } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { api } from "../../../convex/_generated/api";
import { Text } from "../../../components/ui/Text";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Skeleton } from "../../../components/ui/Skeleton";
import { Header } from "../../../components/ui/Header";
import { colors, spacing, borderRadius } from "../../../lib/theme";
import { useLocation } from "../../../lib/useLocation";
import { PaystackModal } from "../../../components/PaystackModal";

export default function BookingWizard() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { location } = useLocation();
  const createOrder = useMutation(api.orders.createOrder);

  const pro = useQuery(api.services.getProById, { proId: id as any });

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1); // 1 for forward, -1 for backward
  const [loading, setLoading] = useState(false);

  const [description, setDescription] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [showPaystack, setShowPaystack] = useState(false);
  const user = useQuery(api.users.getCurrentUser);

  const pickImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setDirection(1);
    setStep((s) => s + 1);
  };
  
  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step === 1) {
      router.back();
    } else {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  };

  const handleBook = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (!description.trim()) {
      alert("Please describe the job");
      return;
    }
    if (!pro) return;
    setShowPaystack(true);
  };

  const handlePaystackSuccess = async (res: any) => {
    setShowPaystack(false);
    setLoading(true);
    try {
      await createOrder({
        proId: id as any,
        categoryId: pro?.categoryId as any,
        categoryName: pro?.categoryTitle || "Service",
        description: description.trim(),
        address: location?.address || "Selected Location",
        clientLat: location?.latitude || 6.5244,
        clientLng: location?.longitude || 3.3792,
        scheduledAt: date.getTime(),
        amountNaira: pro?.basePriceNaira || 1,
      });

      router.replace("/(screens)/booking-confirmation");
    } catch (err: any) {
      alert(err.message || "Failed to book pro");
    } finally {
      setLoading(false);
    }
  };

  if (!pro) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header title="Booking" showBack />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Skeleton width="100%" height={28} />
          <Skeleton width="100%" height={120} style={{ marginTop: spacing.xl, borderRadius: 16 }} />
          <Skeleton width="100%" height={80} style={{ marginTop: spacing.xl, borderRadius: 16 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const steps = [
    { num: 1, label: "Details" },
    { num: 2, label: "Schedule" },
    { num: 3, label: "Confirm" },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        
        {/* Progress Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            {steps.map((s) => (
              <View key={s.num} style={[styles.stepDot, step >= s.num && styles.stepDotActive]} />
            ))}
          </View>
          <Text variant="labelLarge" color="onSurfaceVariant" style={styles.stepText}>{step}/3</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          
          {/* Step 1: Description */}
          {step === 1 && (
            <Animated.View 
              key="step1"
              entering={direction === 1 ? FadeInRight.springify().damping(18) : FadeInLeft.springify().damping(18)}
              exiting={direction === 1 ? FadeOutLeft : FadeOutRight}
              layout={Layout.springify()}
              style={styles.stepContainer}
            >
              <Text variant="displaySmall" color="onSurface" style={styles.title}>
                Describe the Job
              </Text>
              <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.subtitle}>
                What exactly do you need help with?
              </Text>

              <Input
                label="Description"
                placeholder="E.g., The pipe under the kitchen sink is leaking heavily..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={5}
                style={styles.textArea}
              />

              <Text variant="titleMedium" color="onSurface" style={styles.imageLabel}>
                Add a photo (optional)
              </Text>
              <TouchableOpacity style={styles.imagePicker} onPress={pickImage} activeOpacity={0.8}>
                {imageUri ? (
                  <View style={styles.previewContainer}>
                    <Image source={{ uri: imageUri }} style={styles.previewImage} />
                    <View style={styles.editImageOverlay}>
                      <MaterialIcons name="edit" size={24} color={colors.surface} />
                    </View>
                  </View>
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <View style={styles.iconCircle}>
                      <MaterialIcons name="add-a-photo" size={28} color={colors.primary} />
                    </View>
                    <Text variant="labelLarge" color="onSurface" style={{ marginTop: spacing.md }}>
                      Upload Photo
                    </Text>
                    <Text variant="bodySmall" color="outline" style={{ marginTop: 4 }}>
                      Help the pro understand the issue better
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Step 2: Date & Time */}
          {step === 2 && (
            <Animated.View 
              key="step2"
              entering={direction === 1 ? FadeInRight.springify().damping(18) : FadeInLeft.springify().damping(18)}
              exiting={direction === 1 ? FadeOutLeft : FadeOutRight}
              layout={Layout.springify()}
              style={styles.stepContainer}
            >
              <Text variant="displaySmall" color="onSurface" style={styles.title}>
                Schedule Time
              </Text>
              <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.subtitle}>
                When do you need the pro to arrive?
              </Text>

              <Text variant="titleMedium" color="onSurface" style={styles.sectionLabel}>Date</Text>
              <TouchableOpacity style={styles.chunkyPickerBtn} onPress={() => setShowDatePicker(true)} activeOpacity={0.8}>
                <View style={styles.chunkyIconBox}>
                  <MaterialIcons name="event" size={24} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="labelLarge" color="onSurface">Selected Date</Text>
                  <Text variant="titleMedium" color="primary" style={{ marginTop: 2, fontWeight: "bold" }}>
                    {date.toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric' })}
                  </Text>
                </View>
                <MaterialIcons name="edit" size={20} color={colors.outline} />
              </TouchableOpacity>

              <Text variant="titleMedium" color="onSurface" style={styles.sectionLabel}>Time</Text>
              <TouchableOpacity style={styles.chunkyPickerBtn} onPress={() => setShowTimePicker(true)} activeOpacity={0.8}>
                <View style={styles.chunkyIconBox}>
                  <MaterialIcons name="access-time" size={24} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="labelLarge" color="onSurface">Selected Time</Text>
                  <Text variant="titleMedium" color="primary" style={{ marginTop: 2, fontWeight: "bold" }}>
                    {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </Text>
                </View>
                <MaterialIcons name="edit" size={20} color={colors.outline} />
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="default"
                  minimumDate={new Date()}
                  onChange={(e, selectedDate) => {
                    setShowDatePicker(false);
                    if (selectedDate) setDate(selectedDate);
                  }}
                />
              )}

              {showTimePicker && (
                <DateTimePicker
                  value={date}
                  mode="time"
                  display="default"
                  onChange={(e, selectedDate) => {
                    setShowTimePicker(false);
                    if (selectedDate) setDate(selectedDate);
                  }}
                />
              )}
            </Animated.View>
          )}

          {/* Step 3: Review & Confirm */}
          {step === 3 && (
            <Animated.View 
              key="step3"
              entering={direction === 1 ? FadeInRight.springify().damping(18) : FadeInLeft.springify().damping(18)}
              exiting={direction === 1 ? FadeOutLeft : FadeOutRight}
              layout={Layout.springify()}
              style={styles.stepContainer}
            >
              <Text variant="displaySmall" color="onSurface" style={styles.title}>
                Review Details
              </Text>
              <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.subtitle}>
                Check everything is correct before confirming.
              </Text>

              {/* Receipt Card */}
              <View style={styles.receiptCard}>
                <View style={styles.receiptHeader}>
                  <View style={styles.proAvatar}>
                    <MaterialIcons name="person" size={28} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="titleLarge" color="onSurface" style={{ fontWeight: "bold" }}>{pro.fullName}</Text>
                    <Text variant="bodyMedium" color="onSurfaceVariant">{pro.categoryTitle}</Text>
                  </View>
                </View>

                <View style={styles.receiptDashedLine} />

                <View style={styles.receiptRow}>
                  <View style={styles.receiptIconBox}>
                    <MaterialIcons name="description" size={20} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="labelMedium" color="outline">Task Details</Text>
                    <Text variant="bodyLarge" color="onSurface" style={{ marginTop: 2 }}>{description}</Text>
                  </View>
                </View>

                <View style={styles.receiptRow}>
                  <View style={styles.receiptIconBox}>
                    <MaterialIcons name="event" size={20} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="labelMedium" color="outline">Schedule</Text>
                    <Text variant="bodyLarge" color="onSurface" style={{ marginTop: 2 }}>
                      {date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} at {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>

                <View style={styles.receiptRow}>
                  <View style={styles.receiptIconBox}>
                    <MaterialIcons name="location-on" size={20} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="labelMedium" color="outline">Location</Text>
                    <Text variant="bodyLarge" color="onSurface" style={{ marginTop: 2 }} numberOfLines={2}>
                      {location?.address || "Using current device location"}
                    </Text>
                  </View>
                </View>

                <View style={styles.receiptSolidLine} />

                <View style={styles.receiptTotalRow}>
                  <Text variant="titleMedium" color="onSurfaceVariant">Estimated Total</Text>
                  <Text variant="displaySmall" color="primary" style={{ fontWeight: "bold" }}>
                    ₦{pro.basePriceNaira?.toLocaleString() || "Negotiable"}
                  </Text>
                </View>
              </View>
            </Animated.View>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Sticky Footer Panel */}
        <View style={styles.footerPanel}>
          {step < 3 ? (
            <Button 
              label="Continue" 
              onPress={handleNext} 
              disabled={step === 1 && !description.trim()}
              style={styles.footerButton} 
            />
          ) : (
            <Button
              label="Confirm & Book"
              onPress={handleBook}
              loading={loading}
              style={styles.footerButton}
            />
          )}
        </View>

      </KeyboardAvoidingView>

      {user?.email && (
        <PaystackModal
          visible={showPaystack}
          onClose={() => setShowPaystack(false)}
          onSuccess={handlePaystackSuccess}
          onCancel={() => setShowPaystack(false)}
          amount={pro?.basePriceNaira || 0}
          email={user.email}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface, paddingTop: Platform.OS === "android" ? 40 : 0 },
  header: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "space-between", 
    paddingHorizontal: spacing.xl, 
    paddingBottom: spacing.md,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    zIndex: 10,
  },
  backBtn: { 
    width: 44, 
    height: 44, 
    justifyContent: "center", 
    alignItems: "flex-start" 
  },
  headerCenter: { flexDirection: "row", gap: spacing.sm, alignItems: "center" },
  stepDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.surfaceContainerHigh },
  stepDotActive: { backgroundColor: colors.primary, width: 24 },
  stepText: { width: 44, textAlign: "right", fontWeight: "bold" },
  scrollContent: { padding: spacing.xl },
  stepContainer: { flex: 1, width: "100%" },
  title: { fontWeight: "bold", marginBottom: spacing.xs },
  subtitle: { marginBottom: spacing.xxl },
  textArea: { 
    height: 140, 
    textAlignVertical: "top", 
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    fontSize: 16,
  },
  imageLabel: { marginBottom: spacing.md, marginTop: spacing.xl, fontWeight: "bold" },
  imagePicker: { 
    height: 200, 
    borderRadius: borderRadius.xl, 
    borderWidth: 2, 
    borderColor: colors.outlineVariant, 
    borderStyle: "dashed", 
    overflow: "hidden", 
    backgroundColor: colors.surfaceContainerLowest 
  },
  imagePlaceholder: { flex: 1, justifyContent: "center", alignItems: "center" },
  iconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primaryContainer, justifyContent: "center", alignItems: "center" },
  previewContainer: { flex: 1 },
  previewImage: { width: "100%", height: "100%" },
  editImageOverlay: { position: "absolute", bottom: spacing.md, right: spacing.md, width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" },
  sectionLabel: { fontWeight: "bold", marginBottom: spacing.md, marginTop: spacing.xl },
  chunkyPickerBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    gap: spacing.md,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  chunkyIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryContainer,
    justifyContent: "center",
    alignItems: "center",
  },
  receiptCard: { 
    backgroundColor: colors.surfaceContainerLowest, 
    padding: spacing.xl, 
    borderRadius: 24, 
    borderWidth: 1.5, 
    borderColor: colors.outlineVariant,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },
  receiptHeader: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.xl },
  proAvatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primaryContainer, justifyContent: "center", alignItems: "center" },
  receiptDashedLine: { height: 1, borderBottomWidth: 1.5, borderColor: colors.outlineVariant, borderStyle: "dashed", marginBottom: spacing.xl },
  receiptSolidLine: { height: 1.5, backgroundColor: colors.outlineVariant, marginVertical: spacing.lg },
  receiptRow: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.xl },
  receiptIconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceContainerHigh, justifyContent: "center", alignItems: "center" },
  receiptTotalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.xs },
  footerPanel: { 
    position: "absolute", 
    bottom: 0, 
    left: 0, 
    right: 0, 
    backgroundColor: colors.surface, 
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: spacing.xl, 
    paddingTop: spacing.xl, 
    paddingBottom: Platform.OS === "ios" ? 36 : spacing.xl, 
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 24,
  },
  footerButton: { height: 56 },
});
