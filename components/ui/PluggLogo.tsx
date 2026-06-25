import React from "react";
import { View, StyleSheet, ViewStyle, Text as RNText } from "react-native";
import Svg, { Rect, Circle } from "react-native-svg";
import { colors } from "../../lib/theme";

interface PluggLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showWordmark?: boolean;
  style?: ViewStyle;
  color?: string;
}

const SIZES = {
  sm: { icon: 20, fontSize: 16, lineHeight: 22 },
  md: { icon: 28, fontSize: 22, lineHeight: 30 },
  lg: { icon: 36, fontSize: 28, lineHeight: 38 },
  xl: { icon: 48, fontSize: 38, lineHeight: 50 },
};

function PlugIcon({ size, color }: { size: number; color?: string }) {
  // Always use rich yellow for the icon to match Chowdeck, ignoring the text color override
  const iconColor = "#FFC107";
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Rect x="12" y="18" width="24" height="22" rx="6" fill={iconColor} />
      <Rect x="16" y="6" width="5" height="14" rx="2.5" fill={iconColor} />
      <Rect x="27" y="6" width="5" height="14" rx="2.5" fill={iconColor} />
      <Circle cx="24" cy="40" r="3" fill={iconColor} />
      <Rect x="18" y="24" width="12" height="8" rx="2" fill="white" opacity="0.4" />
    </Svg>
  );
}

export function PluggLogo({ size = "md", showWordmark = true, style, color }: PluggLogoProps) {
  const s = SIZES[size];

  return (
    <View style={[styles.container, style]}>
      <PlugIcon size={s.icon} />
      {showWordmark && (
        <RNText
          style={[
            styles.wordmark,
            {
              fontSize: s.fontSize,
              lineHeight: s.lineHeight,
              color: color || colors.primary,
            },
          ]}
        >
          Plugg.
        </RNText>
      )}
    </View>
  );
}

export { PlugIcon };

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  wordmark: {
    fontFamily: "Outfit_700Bold",
    letterSpacing: 0.5,
  },
});
