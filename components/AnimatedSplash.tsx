import React, { useEffect, useState } from "react";
import { View, StyleSheet, Dimensions, StatusBar } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
} from "react-native-reanimated";
import { PlugIcon } from "./ui/PluggLogo";
import { Text } from "./ui/Text";
import { colors } from "../lib/theme";

const { width, height } = Dimensions.get("window");

interface AnimatedSplashProps {
  onFinish: () => void;
}

export function AnimatedSplash({ onFinish }: AnimatedSplashProps) {
  const iconOpacity = useSharedValue(0);
  const iconScale = useSharedValue(0.5);
  const textOpacity = useSharedValue(0);
  const taglineOpacity = useSharedValue(0);

  useEffect(() => {
    // Icon fade + scale in
    iconOpacity.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) });
    iconScale.value = withSpring(1, { damping: 12, stiffness: 100 });

    // Wordmark fade in (delayed)
    textOpacity.value = withDelay(300, withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }));

    // Tagline fade in (more delayed)
    taglineOpacity.value = withDelay(600, withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }));

    // Finish after total animation
    const timer = setTimeout(() => {
      onFinish();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const iconStyle = useAnimatedStyle(() => ({
    opacity: iconOpacity.value,
    transform: [{ scale: iconScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      <View style={styles.content}>
        {/* Icon */}
        <Animated.View style={iconStyle}>
          <PlugIcon size={72} />
        </Animated.View>

        {/* Wordmark */}
        <Animated.View style={textStyle}>
          <Text style={styles.wordmark} color="primary">
            Plugg.
          </Text>
        </Animated.View>

        {/* Tagline */}
        <Animated.View style={taglineStyle}>
          <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.tagline}>
            Get anything done.
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    gap: 12,
  },
  wordmark: {
    fontFamily: "Inter_700Bold",
    fontSize: 42,
    lineHeight: 54,
    letterSpacing: 0.5,
  },
  tagline: {
    marginTop: 4,
  },
});
