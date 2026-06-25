import React, { useEffect } from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
} from "react-native-reanimated";
import { PluggLogo } from "./ui/PluggLogo";
import { colors } from "../lib/theme";

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const { width, height } = useWindowDimensions();
  
  // Animation values
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.9);
  const landscapeTranslateY = useSharedValue(height * 0.3); // Start slightly off-screen downwards
  const landscapeOpacity = useSharedValue(0);

  useEffect(() => {
    // 1. Logo fades in and scales to normal size
    logoOpacity.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.ease) });
    logoScale.value = withSpring(1, { damping: 15, stiffness: 80 });

    // 2. Landscape slowly slides up from the bottom
    landscapeOpacity.value = withDelay(200, withTiming(1, { duration: 600 }));
    landscapeTranslateY.value = withDelay(
      200,
      withTiming(0, { duration: 800, easing: Easing.out(Easing.cubic) })
    );

    // 3. Trigger onFinish after total duration (2.5 seconds)
    const timeout = setTimeout(() => {
      onFinish();
    }, 2500);

    return () => clearTimeout(timeout);
  }, []);

  const logoStyle = useAnimatedStyle(() => {
    return {
      opacity: logoOpacity.value,
      transform: [{ scale: logoScale.value }],
    };
  });

  const landscapeStyle = useAnimatedStyle(() => {
    return {
      opacity: landscapeOpacity.value,
      transform: [{ translateY: landscapeTranslateY.value }],
    };
  });

  return (
    <View style={styles.container}>
      {/* Animated Landscape Background */}
      <Animated.Image 
        source={require("../assets/images/lagos_splash_landscape.png")}
        style={[styles.landscapeImage, { width, height }, landscapeStyle]}
        resizeMode="cover"
      />

      {/* Main Logo Container */}
      <Animated.View style={[styles.contentContainer, logoStyle]}>
        <PluggLogo size="xl" color={colors.onPrimary} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  landscapeImage: {
    position: "absolute",
    bottom: 0,
    left: 0,
  },
  contentContainer: {
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    // Slightly offset upwards to leave room for the landscape visually
    transform: [{ translateY: -40 }],
  },
});
