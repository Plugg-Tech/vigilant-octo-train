import React, { useState } from "react";
import { View, StyleSheet, Dimensions, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import Animated, {
  FadeInRight,
  FadeOutLeft,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { MaterialIcons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { ToolboxIllustration, WalletIllustration, BadgeIllustration } from "../../components/Illustrations";
import { colors, spacing, borderRadius, typography } from "../../lib/theme";

const { height } = Dimensions.get("window");

const STEPS = [
  {
    Illustration: ToolboxIllustration,
    title: "What's your skill?",
    desc: "Select the services you offer. You can add more later.",
    isInteractive: true,
  },
  {
    Illustration: WalletIllustration,
    title: "Set your rates",
    desc: "You can set different prices for different services. Start with your base rate.",
    isInteractive: false,
  },
  {
    Illustration: BadgeIllustration,
    title: "Get verified",
    desc: "Upload your ID and a selfie. This builds trust with clients and gets you more bookings.",
    isInteractive: false,
  },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function CTAButton({ label, variant = "primary", onPress, disabled }: any) {
  const scale = useSharedValue(1);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scale.value = withSpring(0.97, { damping: 12, stiffness: 90 });
  };

  const handlePressOut = () => {
    if (disabled) return;
    scale.value = withSpring(1, { damping: 12, stiffness: 90 });
  };

  const isPrimary = variant === "primary";

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.ctaBtn,
        isPrimary ? styles.ctaPrimary : styles.ctaOutline,
        disabled && styles.ctaDisabled,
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

export default function OnboardingProScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  
  const categories = useQuery(api.services.getCategories);

  const toggleCategory = (id: string) => {
    Haptics.selectionAsync();
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const goToProfile = () => {
    router.replace(`/(auth)/sign-up?role=pro&categories=${encodeURIComponent(JSON.stringify(selectedCategories))}`);
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      goToProfile();
    }
  };

  const current = STEPS[step];
  const CurrentIllustration = current.Illustration;

  return (
    <View style={styles.container}>
      {/* Top Green Section */}
      <View style={[styles.topSection, { height: height * 0.45 }]}>
        <Animated.View 
          key={`ill-${step}`}
          entering={FadeInRight.springify()} 
          exiting={FadeOutLeft.springify()}
          style={styles.illustrationWrapper}
        >
          <CurrentIllustration size={180} />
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

          {/* Interactive Content (Step 0) */}
          {current.isInteractive && step === 0 && (
            <Animated.View entering={FadeInRight.delay(300).springify()} style={styles.interactiveArea}>
              <ScrollView 
                contentContainerStyle={styles.categoryGrid} 
                showsVerticalScrollIndicator={false}
                bounces={false}
              >
                {!categories ? (
                  <ActivityIndicator size="large" color={colors.primary} />
                ) : (
                  categories.map((cat) => {
                    const isSelected = selectedCategories.includes(cat._id);
                    // Use a fallback icon if it's not defined, assuming cat has title
                    const iconName = "home-repair-service"; 
                    return (
                      <Pressable
                        key={cat._id}
                        style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
                        onPress={() => toggleCategory(cat._id)}
                      >
                        <MaterialIcons 
                          name={iconName} 
                          size={20} 
                          color={isSelected ? colors.onPrimary : colors.primary} 
                        />
                        <Text 
                          variant="labelMedium" 
                          color={isSelected ? "onPrimary" : "onSurface"}
                          style={{ fontWeight: isSelected ? "bold" : "normal" }}
                        >
                          {cat.title}
                        </Text>
                      </Pressable>
                    );
                  })
                )}
              </ScrollView>
            </Animated.View>
          )}
        </View>

        <View style={styles.footer}>
          <CTAButton
            label={step === STEPS.length - 1 ? "Complete Setup" : "Next"}
            onPress={handleNext}
            disabled={step === 0 && selectedCategories.length === 0}
          />
          {step < STEPS.length - 1 ? (
            <Pressable onPress={goToProfile} style={styles.skipBtn}>
              <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.skipText}>
                Do This Later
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
    marginBottom: spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceVariant,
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
    marginBottom: spacing.xl,
  },
  interactiveArea: {
    flex: 1,
    width: "100%",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "center",
    paddingBottom: spacing.md,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    borderWidth: 1.5,
    borderColor: colors.surfaceVariant,
    backgroundColor: colors.surfaceContainerLowest,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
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
  ctaDisabled: {
    backgroundColor: colors.surfaceVariant,
    shadowOpacity: 0,
    elevation: 0,
  },
  skipBtn: {
    alignItems: "center",
    padding: spacing.xs,
  },
  skipText: {
    textDecorationLine: "underline",
  },
  skipBtnPlaceholder: {
    height: 28,
  },
});
