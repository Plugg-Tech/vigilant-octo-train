import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView, Pressable, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import Animated, {
  FadeIn,
  FadeOut,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Text } from "../../components/ui/Text";
import { PluggLogo } from "../../components/ui/PluggLogo";
import { colors, spacing, borderRadius, typography } from "../../lib/theme";

const HEADLINES = [
  "Wetin you need?",
  "Ki lo fe?",
  "Kuna buƙata?",
  "Kedu ihe ọchịchị?",
  "What do you need?",
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function CTAButton({ label, variant = "primary", onPress }: any) {
  const scale = useSharedValue(1);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scale.value = withSpring(0.97, { damping: 12, stiffness: 90 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 90 });
  };

  const isPrimary = variant === "primary";

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      style={[
        styles.ctaBtn,
        isPrimary ? styles.ctaPrimary : styles.ctaOutline,
        style,
      ]}
    >
      <Text
        variant="labelLarge"
        color={isPrimary ? "onPrimary" : "primary"}
        style={{ fontWeight: "bold" }}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const { height } = useWindowDimensions();

  useEffect(() => {
    const interval = setInterval(() => {
      setHeadlineIndex((prev) => (prev + 1) % HEADLINES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      {/* Top Green Section */}
      <View style={[styles.topSection, { height: height * 0.55 }]}>
        <View style={styles.logoWrapper}>
          <PluggLogo size="xl" color={colors.onPrimary} />
        </View>
      </View>

      {/* Bottom Cream Card */}
      <View style={styles.bottomCard}>
        <View style={styles.textContainer}>
          <View style={styles.headlineWrapper}>
            <Animated.View key={headlineIndex} entering={FadeIn} exiting={FadeOut}>
              <Text variant="displaySmall" color="primary" style={styles.headline}>
                {HEADLINES[headlineIndex]}
              </Text>
            </Animated.View>
          </View>
          <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.subheadline}>
            Find verified pros near you. Pay securely. Get it done.
          </Text>
        </View>

        <View style={styles.actionContainer}>
          <CTAButton
            label="Post a Task"
            variant="primary"
            onPress={() => router.push("/(auth)/onboarding-client")}
          />
          <CTAButton
            label="Become a Pro"
            variant="outline"
            onPress={() => router.push("/(auth)/onboarding-pro")}
          />
          
          <View style={styles.footer}>
            <Pressable onPress={() => router.push("/(auth)/sign-in")}>
              <Text variant="bodyMedium" color="onSurfaceVariant">
                Already have an account? <Text variant="bodyMedium" color="primary" style={styles.footerLink}>Log In</Text>
              </Text>
            </Pressable>
            
            <Pressable onPress={() => router.push("/(client)")} style={styles.guestLink}>
              <Text variant="bodySmall" color="onSurfaceVariant" style={{ textDecorationLine: "underline" }}>
                Browse as Guest
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  topSection: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  logoWrapper: {
    // No extra margin needed since it's centered
  },
  bottomCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxxl, // Reduced from 90 to normal spacing
    paddingBottom: spacing.xxl,
    justifyContent: "space-between",
  },
  textContainer: {
    alignItems: "center",
    gap: spacing.sm,
  },
  headlineWrapper: {
    height: 48,
    justifyContent: "center",
  },
  headline: {
    textAlign: "center",
    letterSpacing: -1,
  },
  subheadline: {
    textAlign: "center",
  },
  actionContainer: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  ctaBtn: {
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  ctaPrimary: {
    backgroundColor: colors.primary,
  },
  ctaOutline: {
    backgroundColor: "transparent",
  },
  footer: {
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  footerLink: {
    fontFamily: typography.bodyMedium.fontFamily,
    fontWeight: "bold",
  },
  guestLink: {
    padding: spacing.xs,
  },
});
