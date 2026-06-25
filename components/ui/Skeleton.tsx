import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet, ViewStyle } from "react-native";
import { colors, borderRadius } from "../../lib/theme";

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  style?: ViewStyle;
  variant?: "circular" | "rectangular" | "text";
}

export function Skeleton({ width, height, style, variant = "rectangular" }: SkeletonProps) {
  const animatedValue = useRef(new Animated.Value(0.3)).current;
  const shimmerTranslate = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 0.6,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(shimmerTranslate, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    ).start();
  }, [animatedValue, shimmerTranslate]);

  const baseStyle: any = {
    width: width || "100%",
    height: height || 20,
    backgroundColor: colors.outlineVariant,
    overflow: "hidden",
  };

  if (variant === "circular") {
    baseStyle.borderRadius = typeof width === "number" ? width / 2 : 50;
  } else if (variant === "text") {
    baseStyle.borderRadius = borderRadius.sm;
  } else {
    baseStyle.borderRadius = borderRadius.md;
  }

  return (
    <Animated.View style={[baseStyle, style, { opacity: animatedValue }]}>
      <Animated.View
        style={[
          styles.shimmer,
          {
            transform: [
              {
                translateX: shimmerTranslate.interpolate({
                  inputRange: [-1, 1],
                  outputRange: [-200, 200],
                }),
              },
            ],
          },
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shimmer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
});
