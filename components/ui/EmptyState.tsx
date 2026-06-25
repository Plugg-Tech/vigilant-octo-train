import React from "react";
import { View, StyleSheet, Image, ImageSourcePropType } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Text } from "./Text";
import { Button } from "./Button";
import { colors, spacing } from "../../lib/theme";

interface EmptyStateProps {
  icon?: keyof typeof MaterialIcons.glyphMap;
  illustration?: ImageSourcePropType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  iconColor?: string;
  iconBgColor?: string;
}

export function EmptyState({
  icon,
  illustration,
  title,
  description,
  actionLabel,
  onAction,
  iconColor = colors.primary,
  iconBgColor = colors.primaryContainer,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {illustration ? (
        <Image source={illustration} style={styles.illustration} resizeMode="contain" />
      ) : icon ? (
        <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
          <MaterialIcons name={icon} size={48} color={iconColor} />
        </View>
      ) : null}
      
      <Text variant="titleLarge" color="onSurface" style={styles.title}>
        {title}
      </Text>
      <Text variant="bodyLarge" color="textSecondary" style={styles.description}>
        {description}
      </Text>
      {actionLabel && onAction && (
        <Button label={actionLabel} onPress={onAction} style={styles.button} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
    width: "100%",
  },
  illustration: {
    width: 200,
    height: 160,
    marginBottom: spacing.xl,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  title: {
    fontWeight: "bold",
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  description: {
    textAlign: "center",
    marginBottom: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  button: {
    paddingHorizontal: spacing.xl,
  },
});
