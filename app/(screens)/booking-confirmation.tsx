import React, { useEffect } from "react";
import { View, StyleSheet, SafeAreaView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeInDown, ZoomIn, Keyframe } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { Icons } from "../../components/Icons";
import { colors, spacing, borderRadius } from "../../lib/theme";

export default function BookingConfirmationScreen() {
  const router = useRouter();

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const bounceKeyframe = new Keyframe({
    0: { transform: [{ scale: 0 }] },
    50: { transform: [{ scale: 1.1 }] },
    100: { transform: [{ scale: 1 }] },
  }).duration(600);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        {/* Success Icon */}
        <Animated.View 
          entering={ZoomIn.springify().damping(12).delay(100)} 
          style={styles.circle}
        >
          <Animated.View entering={bounceKeyframe.delay(300)}>
            <Icons.Check size={64} color={colors.primary} strokeWidth={3.5} />
          </Animated.View>
        </Animated.View>

        {/* Content */}
        <Animated.View 
          entering={FadeInDown.springify().damping(16).delay(400)} 
          style={styles.content}
        >
          <Text variant="displayMedium" color="onSurface" style={styles.title}>
            Booking Sent!
          </Text>

          <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.desc}>
            Your request is on its way to the pro. Hang tight!
          </Text>

          <View style={styles.infoCard}>
            <View style={styles.infoIconBox}>
              <MaterialIcons name="schedule" size={24} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleMedium" color="onSurface" style={{ fontWeight: "bold" }}>
                What happens next?
              </Text>
              <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.infoText}>
                The pro has 24 hours to review and accept your booking. We'll send you a push notification the moment they respond.
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Action Buttons */}
        <Animated.View 
          entering={FadeInDown.springify().damping(16).delay(600)} 
          style={styles.actions}
        >
          <Button
            label="View My Bookings"
            onPress={() => router.replace("/(client)/bookings")}
            style={styles.button}
          />
          <Button
            label="Back to Home"
            variant="secondary"
            onPress={() => router.replace("/(client)")}
            style={styles.button}
          />
        </Animated.View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface, paddingTop: Platform.OS === "android" ? 40 : 0 },
  container: { flex: 1, padding: spacing.xl, justifyContent: "space-between", paddingBottom: spacing.xxxl },
  circle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.primaryContainer,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: spacing.xxxl * 2,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  content: {
    alignItems: "center",
    width: "100%",
    marginTop: spacing.xxxl,
  },
  title: { fontWeight: "bold", marginBottom: spacing.sm, textAlign: "center" },
  desc: { textAlign: "center", marginBottom: spacing.xxl, paddingHorizontal: spacing.lg, lineHeight: 24 },
  infoCard: { 
    flexDirection: "row",
    backgroundColor: colors.surfaceContainerLowest, 
    padding: spacing.xl, 
    borderRadius: 24, 
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    width: "100%",
    gap: spacing.md,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  infoIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryContainer,
    justifyContent: "center",
    alignItems: "center",
  },
  infoText: { marginTop: 4, lineHeight: 22 },
  actions: { width: "100%", gap: spacing.md, marginTop: spacing.xxl },
  button: { width: "100%", height: 56 },
});
