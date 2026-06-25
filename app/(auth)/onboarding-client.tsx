import React, { useState } from "react";
import { View, StyleSheet, Dimensions, Pressable } from "react-native";
import { useRouter } from "expo-router";
import Animated, {
  FadeInRight,
  FadeOutLeft,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Text } from "../../components/ui/Text";
import { MapPinIllustration, BookingIllustration, SecurePaymentIllustration } from "../../components/Illustrations";
import { colors, spacing, borderRadius, typography } from "../../lib/theme";

const { height } = Dimensions.get("window");

const STEPS = [
  {
    Illustration: MapPinIllustration,
    title: "Where you dey?",
    desc: "We use your location to match you with the best professionals in your area.",
  },
  {
    Illustration: BookingIllustration,
    title: "Sharp sharp!",
    desc: "Describe your job, pick a time, and get matched instantly.",
  },
  {
    Illustration: SecurePaymentIllustration,
    title: "Your money dey safe",
    desc: "Your payment is held securely in escrow until the job is done to your satisfaction.",
  },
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

export default function OnboardingClientScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      router.replace("/(auth)/sign-up?role=client");
    }
  };

  const current = STEPS[step];
  const CurrentIllustration = current.Illustration;

  return (
    <View style={styles.container}>
      {/* Top Green Section */}
      <View style={[styles.topSection, { height: height * 0.55 }]}>
        <Animated.View 
          key={`ill-${step}`}
          entering={FadeInRight.springify()} 
          exiting={FadeOutLeft.springify()}
          style={styles.illustrationWrapper}
        >
          <CurrentIllustration size={220} />
        </Animated.View>
      </View>

      {/* Bottom Cream Card */}
      <View style={styles.bottomCard}>
        {/* Progress Dots */}
        <View style={styles.progress}>
          {STEPS.map((_, i) => (
            <Animated.View 
              key={i} 
              style={[
                styles.dot, 
                i === step && styles.activeDot, 
                i < step && styles.doneDot
              ]} 
            />
          ))}
        </View>

        <View style={styles.textContainer}>
          <Animated.View key={`title-${step}`} entering={FadeInRight.delay(100).springify()}>
            <Text variant="headlineMedium" color="primary" style={styles.title}>
              {current.title}
            </Text>
          </Animated.View>
          <Animated.View key={`desc-${step}`} entering={FadeInRight.delay(200).springify()}>
            <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.desc}>
              {current.desc}
            </Text>
          </Animated.View>
        </View>

        <View style={styles.footer}>
          <CTAButton
            label={step === STEPS.length - 1 ? "Get Started" : "Next"}
            onPress={handleNext}
          />
          {step < STEPS.length - 1 ? (
            <Pressable onPress={() => router.replace("/(auth)/sign-up?role=client")} style={styles.skipBtn}>
              <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.skipText}>
                Skip
              </Text>
            </Pressable>
          ) : (
            <View style={styles.skipBtnPlaceholder} />
          )}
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
    justifyContent: "center",
    alignItems: "center",
  },
  illustrationWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  bottomCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
    justifyContent: "space-between",
  },
  progress: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceVariant, // or outlineVariant
  },
  activeDot: {
    width: 24,
    backgroundColor: colors.primary,
  },
  doneDot: {
    backgroundColor: colors.primary,
  },
  textContainer: {
    flex: 1,
    alignItems: "center",
  },
  title: {
    textAlign: "center",
    marginBottom: spacing.sm,
    fontFamily: typography.headlineMedium.fontFamily,
  },
  desc: {
    textAlign: "center",
    paddingHorizontal: spacing.md,
  },
  footer: {
    gap: spacing.md,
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
  skipBtn: {
    alignItems: "center",
    padding: spacing.xs,
  },
  skipText: {
    textDecorationLine: "underline",
  },
  skipBtnPlaceholder: {
    height: 28, // Maintains spacing when skip is hidden
  },
});
