import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable, Platform } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Text } from "./Text";
import { colors, spacing, borderRadius } from "../../lib/theme";

export interface LocationResult {
  suburb: string;
  state: string;
  latitude: number;
  longitude: number;
  display: string;
  address?: string;
}

interface LocationPickerProps {
  value?: string;
  onSelect: (location: LocationResult) => void;
  placeholder?: string;
  style?: any;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Global event listener for location selection
let locationCallback: ((location: LocationResult) => void) | null = null;

if (typeof global !== "undefined") {
  const originalAddEventListener = global.addEventListener?.bind(global);
  if (!originalAddEventListener) {
    (global as any).addEventListener = (type: string, handler: any) => {
      if (type === "locationSelected") {
        locationCallback = handler;
      }
    };
  }
  if (typeof window !== "undefined") {
    window.addEventListener?.("locationSelected", ((e: CustomEvent) => {
      if (locationCallback) {
        locationCallback(e.detail);
      }
    }) as any);
  }
}

let _onLocationSelected: ((location: LocationResult) => void) | null = null;

export function setLocationSelectionCallback(cb: (location: LocationResult) => void) {
  _onLocationSelected = cb;
}

export function clearLocationSelectionCallback() {
  _onLocationSelected = null;
}

export function onLocationConfirmed(location: LocationResult) {
  if (_onLocationSelected) {
    _onLocationSelected(location);
    _onLocationSelected = null;
  }
}

export function LocationPicker({ value, onSelect, placeholder, style }: LocationPickerProps) {
  const router = useRouter();
  const [displayValue, setDisplayValue] = useState(value || "");
  const scale = useSharedValue(1);

  useEffect(() => {
    if (value) setDisplayValue(value);
  }, [value]);

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 12, stiffness: 90 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 90 });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    _onLocationSelected = (location: LocationResult) => {
      setDisplayValue(location.display);
      onSelect(location);
    };

    router.push({
      pathname: "/(screens)/location",
      params: {},
    });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      style={[styles.trigger, animatedStyle, style]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <MaterialIcons name="location-on" size={24} color={colors.primary} />
      <Text
        variant="bodyLarge"
        color={displayValue ? "onSurface" : "outline"}
        numberOfLines={1}
        style={styles.triggerText}
      >
        {displayValue || placeholder || "Set your location"}
      </Text>
      <MaterialIcons name="chevron-right" size={24} color={colors.outline} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 56, // Match chunky Input
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    width: "100%",
  },
  triggerText: { flex: 1, fontFamily: "Outfit_400Regular" },
});
