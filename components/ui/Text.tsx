import React from "react";
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from "react-native";
import { colors, typography } from "../../lib/theme";

interface TextProps extends RNTextProps {
  variant?: keyof typeof typography;
  color?: keyof typeof colors | string;
  align?: "auto" | "left" | "right" | "center" | "justify";
  weight?: "normal" | "bold" | "500" | "600" | "700" | "800" | "900";
}

export function Text({
  style,
  variant = "bodyMedium",
  color = "onSurface",
  align = "left",
  weight,
  children,
  ...props
}: TextProps) {
  const textStyle = typography[variant];
  // If the color exists in our theme, use it, otherwise assume it's a raw color string
  const colorValue = color in colors ? colors[color as keyof typeof colors] : color;

  return (
    <RNText
      style={[
        textStyle,
        { color: colorValue, textAlign: align },
        weight && { fontWeight: weight },
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
}
