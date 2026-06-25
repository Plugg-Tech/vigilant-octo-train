import { useRef, useEffect } from "react";
import { Animated, Easing } from "react-native";
import * as ExpoHaptics from "expo-haptics";

export const Timing = {
  fast: 150,
  normal: 250,
  slow: 400,
};

export const EasingFn = {
  easeOutQuart: Easing.bezier(0.25, 1, 0.5, 1),
  easeOutQuint: Easing.bezier(0.22, 1, 0.36, 1),
  easeOutExpo: Easing.bezier(0.16, 1, 0.3, 1),
  easeInOutQuart: Easing.bezier(0.76, 0, 0.24, 1),
};

export const Haptics = {
  light: () => ExpoHaptics.impactAsync(ExpoHaptics.ImpactFeedbackStyle.Light),
  medium: () => ExpoHaptics.impactAsync(ExpoHaptics.ImpactFeedbackStyle.Medium),
  heavy: () => ExpoHaptics.impactAsync(ExpoHaptics.ImpactFeedbackStyle.Heavy),
  success: () => ExpoHaptics.notificationAsync(ExpoHaptics.NotificationFeedbackType.Success),
  warning: () => ExpoHaptics.notificationAsync(ExpoHaptics.NotificationFeedbackType.Warning),
  error: () => ExpoHaptics.notificationAsync(ExpoHaptics.NotificationFeedbackType.Error),
  selection: () => ExpoHaptics.selectionAsync(),
};

export function useFadeIn(duration = Timing.normal, delay = 0) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration,
      delay,
      easing: EasingFn.easeOutQuart,
      useNativeDriver: true,
    }).start();
  }, []);

  return { opacity };
}

export function useSlideUp(duration = Timing.normal, delay = 0, distance = 20) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(distance)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        easing: EasingFn.easeOutQuart,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration,
        delay,
        easing: EasingFn.easeOutQuart,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return {
    opacity,
    transform: [{ translateY }],
  };
}

export function useScalePress() {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Haptics.light();
    Animated.timing(scale, {
      toValue: 0.96,
      duration: Timing.fast,
      easing: EasingFn.easeOutQuart,
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.timing(scale, {
      toValue: 1,
      duration: Timing.fast,
      easing: EasingFn.easeOutQuart,
      useNativeDriver: true,
    }).start();
  };

  return { scale, onPressIn, onPressOut };
}

export function usePulse(minValue = 0.95, maxValue = 1.05) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: maxValue,
          duration: 600,
          easing: EasingFn.easeInOutQuart,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: minValue,
          duration: 600,
          easing: EasingFn.easeInOutQuart,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return { scale };
}
