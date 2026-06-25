import React, { useEffect } from "react";
import { View, StyleSheet, SafeAreaView, Dimensions, Platform } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring, withDelay } from "react-native-reanimated";
import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Text } from "../../../components/ui/Text";
import { Button } from "../../../components/ui/Button";
import { colors, spacing } from "../../../lib/theme";

const { height } = Dimensions.get("window");

export default function BookingSuccessScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams();
  const scale = useSharedValue(0.5);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    scale.value = withDelay(100, withSpring(1, { damping: 10, stiffness: 80 }));
  }, []);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Animated.View style={[styles.iconContainer, iconStyle]}>
          <MaterialIcons name="check-circle" size={120} color={colors.primary} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.textContainer}>
          <Text variant="displaySmall" style={styles.title}>
            Booking Confirmed!
          </Text>
          <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.subtitle}>
            Your payment is secure in escrow. We've notified your Pro about the job.
          </Text>
        </Animated.View>
      </View>

      <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.footer}>
        <Button 
          label="View Booking Status" 
          onPress={() => router.replace("/(client)/bookings")}
          style={{ marginBottom: spacing.md }}
        />
        <Button 
          label="Back to Home" 
          variant="outline"
          onPress={() => router.replace("/(client)")} 
        />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingBottom: height * 0.1,
  },
  iconContainer: {
    marginBottom: spacing.xxl,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 8,
  },
  textContainer: {
    alignItems: "center",
  },
  title: {
    fontWeight: "900",
    color: colors.onSurface,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  subtitle: {
    textAlign: "center",
    paddingHorizontal: spacing.xl,
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: Platform.OS === "ios" ? 34 : spacing.xl,
  },
});
