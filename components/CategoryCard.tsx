import React, { useCallback } from "react";
import { View, StyleSheet, Pressable, Image } from "react-native";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { MaterialIcons } from "@expo/vector-icons";
import { Text } from "./ui/Text";
import { getCategoryStyle } from "./CategoryIcons";
import { colors, borderRadius, spacing } from "../lib/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CategoryCardProps {
  id: string;
  name: string;
  iconUrl?: string;
  tag?: string;
  tagColor?: string;
  onPress: (id: string) => void;
}

export const CategoryCard = React.memo(function CategoryCard({ id, name, tag, tagColor = colors.primary, onPress }: CategoryCardProps) {
  const scale = useSharedValue(1);
  const style = getCategoryStyle(name);

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 12, stiffness: 90 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 90 });
  };
  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(id);
  }, [onPress, id]);

  return (
    <AnimatedPressable
      style={[styles.container, useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <View style={styles.squircleWrapper}>
        <View style={[styles.iconContainer, { backgroundColor: style.bgColor }]}>
          {style.image ? (
            <Image source={style.image} style={styles.iconImage} resizeMode="contain" />
          ) : (
            <MaterialIcons name="home-repair-service" size={32} color={colors.primary} />
          )}
        </View>
        
        {/* Overlapping Pill Tag */}
        {tag && (
          <View style={[styles.tagContainer, { backgroundColor: tagColor }]}>
            <Text variant="labelSmall" style={styles.tagText}>
              {tag}
            </Text>
          </View>
        )}
      </View>
      <Text variant="labelMedium" color="onSurface" align="center" style={styles.name} numberOfLines={1}>
        {name}
      </Text>
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  container: {
    width: 88,
    alignItems: "center",
    marginRight: spacing.md,
  },
  squircleWrapper: {
    width: 88,
    height: 88,
    marginBottom: spacing.xs,
    position: "relative",
  },
  iconContainer: {
    width: "100%",
    height: "100%",
    borderRadius: 24, // Chunky Squircle
    justifyContent: "center",
    alignItems: "center",
  },
  iconImage: {
    width: "60%",
    height: "60%",
  },
  tagContainer: {
    position: "absolute",
    top: -6,
    left: -8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  tagText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 10,
  },
  name: {
    marginTop: spacing.xs,
    fontWeight: "600",
  },
});
