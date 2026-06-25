import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, SafeAreaView, Platform, TextInput } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { MaterialIcons } from "@expo/vector-icons";
import { api } from "../../../convex/_generated/api";
import { Text } from "../../../components/ui/Text";
import { Button } from "../../../components/ui/Button";
import { colors, spacing, borderRadius } from "../../../lib/theme";

export default function ReviewScreen() {
  const { orderId } = useLocalSearchParams();
  const router = useRouter();
  const createReview = useMutation(api.reviews.createReview);
  const existingReview = useQuery(api.reviews.getReviewByOrder, { orderId: orderId as any });

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;
    setIsLoading(true);
    try {
      await createReview({
        orderId: orderId as any,
        rating,
        comment: comment.trim() || undefined,
      });
      setSubmitted(true);
    } catch (err: any) {
      alert(err.message || "Failed to submit review");
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted || existingReview) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContent}>
          <View style={styles.successCircle}>
            <MaterialIcons name="check" size={48} color={colors.primary} />
          </View>
          <Text variant="headlineMedium" color="onSurface" style={styles.successTitle}>
            {existingReview ? "Already Reviewed" : "Review Submitted!"}
          </Text>
          <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.successDesc}>
            Thank you for your feedback
          </Text>
          <Button
            label="Back to Bookings"
            onPress={() => router.replace("/(client)/bookings")}
            style={styles.button}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
        </TouchableOpacity>
        <Text variant="titleLarge">Rate Your Experience</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        {/* Stars */}
        <View style={styles.starsContainer}>
          <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.ratingLabel}>
            How was the service?
          </Text>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((s) => (
              <TouchableOpacity key={s} onPress={() => setRating(s)} style={styles.starBtn}>
                <MaterialIcons
                  name={s <= rating ? "star" : "star-border"}
                  size={48}
                  color={s <= rating ? colors.starRating : colors.outlineVariant}
                />
              </TouchableOpacity>
            ))}
          </View>
          <Text variant="bodyMedium" color="onSurfaceVariant">
            {rating === 0 ? "Tap a star to rate" : rating >= 4 ? "Great!" : rating === 3 ? "Okay" : "We're sorry"}
          </Text>
        </View>

        {/* Comment */}
        <View style={styles.commentSection}>
          <Text variant="titleMedium" color="onSurface" style={styles.sectionTitle}>
            Leave a comment (optional)
          </Text>
          <TextInput
            style={styles.textArea}
            placeholder="Tell others about your experience..."
            placeholderTextColor={colors.outline}
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          label="Submit Review"
          onPress={handleSubmit}
          loading={isLoading}
          disabled={rating === 0}
          style={styles.button}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface, paddingTop: Platform.OS === "android" ? 40 : 0 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.xl, paddingBottom: spacing.md },
  content: { flex: 1, padding: spacing.xl },
  starsContainer: { alignItems: "center", marginBottom: spacing.xxl },
  ratingLabel: { marginBottom: spacing.lg },
  stars: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.md },
  starBtn: { padding: spacing.xs },
  commentSection: { flex: 1 },
  sectionTitle: { marginBottom: spacing.md },
  textArea: {
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    minHeight: 120,
  },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  button: { width: "100%" },
  centerContent: { flex: 1, justifyContent: "center", alignItems: "center", padding: spacing.xl, gap: spacing.md },
  successCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primaryContainer, justifyContent: "center", alignItems: "center", marginBottom: spacing.lg },
  successTitle: { marginBottom: spacing.xs },
  successDesc: { marginBottom: spacing.xl },
});
