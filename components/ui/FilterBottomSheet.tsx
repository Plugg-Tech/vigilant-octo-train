import React, { useEffect } from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView, Modal, Pressable, Dimensions } from "react-native";
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, runOnJS, Easing } from "react-native-reanimated";
import { MaterialIcons } from "@expo/vector-icons";
import { Text } from "./Text";
import { Button } from "./Button";
import { colors, spacing, borderRadius } from "../../lib/theme";

interface FilterBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  maxDistance: number | null;
  setMaxDistance: (val: number | null) => void;
  minRating: number | null;
  setMinRating: (val: number | null) => void;
  onApply: () => void;
}

const { height } = Dimensions.get("window");

const DISTANCE_OPTIONS = [
  { label: "Anywhere", value: null },
  { label: "5 km", value: 5 },
  { label: "10 km", value: 10 },
  { label: "20 km", value: 20 },
];

export function FilterBottomSheet({
  visible,
  onClose,
  maxDistance,
  setMaxDistance,
  minRating,
  setMinRating,
  onApply,
}: FilterBottomSheetProps) {
  const translateY = useSharedValue(height);
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      backdropOpacity.value = withTiming(0.4, { duration: 300 });
      // Use a custom spring with overshoot clamping to prevent the sheet from flying past the bottom edge
      translateY.value = withSpring(0, { damping: 20, stiffness: 100, overshootClamping: true });
    } else {
      backdropOpacity.value = withTiming(0, { duration: 250 });
      translateY.value = withTiming(height, { duration: 250, easing: Easing.inOut(Easing.ease) });
    }
  }, [visible]);

  const handleClose = () => {
    backdropOpacity.value = withTiming(0, { duration: 250 });
    translateY.value = withTiming(height, { duration: 250 }, (isFinished) => {
      if (isFinished) runOnJS(onClose)();
    });
  };

  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={handleClose}>
      <View style={styles.modalOverlay}>
        <Animated.View style={[styles.backdrop, animatedBackdropStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
        </Animated.View>
        <Animated.View style={[styles.sheetContent, animatedSheetStyle]}>
          <View style={styles.handleIndicatorWrapper}>
            <View style={styles.handleIndicator} />
          </View>
          <View style={styles.container}>
        <View style={styles.header}>
          <Text variant="titleLarge" style={{ fontWeight: "bold" }}>Filters</Text>
          <TouchableOpacity onPress={() => { setMaxDistance(null); setMinRating(null); }}>
            <Text variant="bodyMedium" color="primary" style={{ fontWeight: "600" }}>Reset</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Distance Filter */}
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>Maximum Distance</Text>
            <View style={styles.chipRow}>
              {DISTANCE_OPTIONS.map((opt) => {
                const isSelected = maxDistance === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.label}
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => setMaxDistance(opt.value)}
                  >
                    <Text
                      variant="bodyMedium"
                      style={{
                        color: isSelected ? colors.onPrimary : colors.onSurface,
                        fontWeight: isSelected ? "bold" : "normal",
                      }}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Rating Filter */}
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>Minimum Rating</Text>
            <TouchableOpacity
              style={[styles.toggleRow, minRating === 4 && styles.toggleRowSelected]}
              onPress={() => setMinRating(minRating === 4 ? null : 4)}
            >
              <MaterialIcons name="star" size={24} color={minRating === 4 ? colors.primary : colors.outline} />
              <Text variant="bodyLarge" style={{ flex: 1, marginLeft: spacing.sm, fontWeight: minRating === 4 ? "bold" : "normal" }}>
                4.0+ Stars Only
              </Text>
              {minRating === 4 && <MaterialIcons name="check-circle" size={24} color={colors.primary} />}
            </TouchableOpacity>
          </View>

        </ScrollView>

        <View style={styles.footer}>
          <Button label="Show Results" onPress={() => { onApply(); handleClose(); }} />
        </View>
      </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000000",
  },
  sheetContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: height * 0.55,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 24,
  },
  handleIndicatorWrapper: {
    width: "100%",
    alignItems: "center",
    paddingVertical: spacing.md,
  },
  handleIndicator: {
    backgroundColor: colors.outlineVariant,
    width: 48,
    height: 6,
    borderRadius: 3,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  section: {
    marginTop: spacing.xl,
  },
  sectionTitle: {
    fontWeight: "bold",
    marginBottom: spacing.md,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  toggleRowSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryContainer,
  },
  footer: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
});
