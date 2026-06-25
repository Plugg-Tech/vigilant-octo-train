import React, { useState } from "react";
import {
  TextInput,
  TextInputProps,
  TouchableOpacity,
  StyleSheet,
  View,
} from "react-native";
import { Text } from "./Text";
import { colors, typography, borderRadius, spacing } from "../../lib/theme";

interface PasswordInputProps extends Omit<TextInputProps, "secureTextEntry"> {
  label?: string;
  error?: string;
}

export function PasswordInput({
  label,
  error,
  style,
  onFocus,
  onBlur,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  return (
    <View style={styles.container}>
      {label && (
        <Text variant="labelMedium" color="onSurface" style={styles.label}>
          {label}
        </Text>
      )}
      <View style={styles.inputRow}>
        <TextInput
          style={[
            styles.input,
            isFocused && styles.inputFocused,
            error ? styles.inputError : null,
            style,
          ]}
          placeholderTextColor={colors.outline}
          secureTextEntry={!visible}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
        <TouchableOpacity
          style={styles.eye}
          onPress={() => setVisible((v) => !v)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text variant="labelLarge" color="primary">
            {visible ? "Hide" : "Show"}
          </Text>
        </TouchableOpacity>
      </View>
      {error && (
        <Text variant="bodySmall" color="error" style={styles.errorText}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
    width: "100%",
  },
  label: {
    marginBottom: spacing.xs,
    fontWeight: "bold",
  },
  inputRow: {
    position: "relative",
    justifyContent: "center",
  },
  input: {
    height: 56, // Chunky height
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingRight: 64,
    color: colors.onSurface,
    fontFamily: "Outfit_400Regular",
    fontSize: 16,
    backgroundColor: colors.surfaceContainerLowest,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  inputError: {
    borderColor: colors.error,
  },
  errorText: {
    marginTop: spacing.xs,
  },
  eye: {
    position: "absolute",
    right: spacing.md,
  },
});
