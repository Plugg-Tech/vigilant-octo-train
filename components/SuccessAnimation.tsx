import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated, Easing } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { colors, spacing, borderRadius } from "../lib/theme";

interface SuccessAnimationProps {
  visible: boolean;
  icon?: keyof typeof MaterialIcons.glyphMap;
  message?: string;
  onComplete?: () => void;
}

export function SuccessAnimation({
  visible,
  icon = "check-circle",
  message = "Success!",
  onComplete,
}: SuccessAnimationProps) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const iconScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 6,
          tension: 100,
          useNativeDriver: true,
        }),
        Animated.spring(iconScale, {
          toValue: 1,
          friction: 4,
          tension: 80,
          useNativeDriver: true,
        }),
      ]).start(() => {
        if (onComplete) {
          setTimeout(onComplete, 1500);
        }
      });
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <Animated.View style={[styles.container, { opacity, transform: [{ scale }] }]}>
        <Animated.View style={[styles.iconContainer, { transform: [{ scale: iconScale }] }]}>
          <MaterialIcons name={icon} size={64} color={colors.onPrimary} />
        </Animated.View>
        <Animated.Text style={[styles.message, { opacity: iconScale }]}>
          {message}
        </Animated.Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(5, 53, 37, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  container: {
    alignItems: "center",
    gap: spacing.xl,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  message: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.onPrimary,
    fontFamily: "Outfit_700Bold",
  },
});
