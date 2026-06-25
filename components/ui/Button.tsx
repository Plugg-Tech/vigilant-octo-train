import React from "react";
import { Pressable, ActivityIndicator, StyleSheet, PressableProps, ViewStyle } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Text } from "./Text";
import { colors, borderRadius, spacing } from "../../lib/theme";

interface ButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  loading?: boolean;
  textColor?: string;
  style?: ViewStyle | ViewStyle[];
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  label,
  variant = "primary",
  loading = false,
  textColor,
  style,
  disabled,
  onPress,
  onPressIn,
  onPressOut,
  ...props
}: ButtonProps) {
  const scale = useSharedValue(1);

  const handlePressIn = (e: any) => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scale.value = withSpring(0.97, { damping: 12, stiffness: 90 });
    onPressIn?.(e);
  };

  const handlePressOut = (e: any) => {
    if (disabled || loading) return;
    scale.value = withSpring(1, { damping: 12, stiffness: 90 });
    onPressOut?.(e);
  };

  const getBgColor = () => {
    if (disabled) return colors.surfaceVariant;
    switch (variant) {
      case "primary": return colors.primary; // Forest Green
      case "secondary": return colors.secondaryContainer;
      case "danger": return colors.error;
      case "outline": return "transparent";
      case "ghost": return "transparent";
      default: return colors.primary;
    }
  };

  const getTextColor = () => {
    if (textColor) return textColor;
    if (disabled) return colors.onSurfaceVariant;
    switch (variant) {
      case "primary": return colors.onPrimary; // White text
      case "secondary": return colors.onSecondaryContainer;
      case "danger": return colors.onError;
      case "outline": return colors.primary;
      case "ghost": return colors.primary;
      default: return colors.onPrimary;
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isPrimary = variant === "primary";
  const isOutline = variant === "outline";

  return (
    <AnimatedPressable
      style={[
        styles.container,
        { backgroundColor: getBgColor() },
        isPrimary && !disabled && styles.shadow,
        isOutline && !disabled && styles.outlineStyle,
        animatedStyle,
        style,
      ]}
      disabled={disabled || loading}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Text variant="labelLarge" color={getTextColor()} style={{ fontWeight: "bold" }}>
          {label}
        </Text>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xxl,
    width: "100%",
  },
  shadow: {
    shadowColor: colors.actionPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  outlineStyle: {
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
});
