import React from "react";
import { View, TextInput, StyleSheet, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { colors, borderRadius, spacing } from "../../lib/theme";

interface SearchBarProps {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onPress?: () => void;
  readonly?: boolean;
}

export function SearchBar({ placeholder = "Search for services...", value, onChangeText, onPress, readonly = false }: SearchBarProps) {
  return (
    <TouchableOpacity activeOpacity={readonly ? 0.7 : 1} onPress={onPress} style={styles.container}>
      <MaterialIcons name="search" size={24} color={colors.outline} style={styles.icon} />
      <View pointerEvents={readonly ? "none" : "auto"} style={{ flex: 1 }}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={colors.outline}
          value={value}
          onChangeText={onChangeText}
          editable={!readonly}
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    height: 56,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Outfit_400Regular",
    color: colors.onSurface,
  },
});
