import React, { useCallback, useMemo } from "react";
import { View, StyleSheet, TouchableOpacity, Image } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Text } from "./ui/Text";
import { colors, borderRadius, spacing } from "../lib/theme";

interface ProCardProps {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviews: number;
  imageUrl?: string;
  distance?: number;
  onPress: (id: string) => void;
}

export const ProCard = React.memo(function ProCard({ id, name, category, rating, reviews, imageUrl, distance, onPress }: ProCardProps) {
  const handlePress = useCallback(() => onPress(id), [onPress, id]);
  const imageSource = useMemo(() => imageUrl ? { uri: imageUrl } : null, [imageUrl]);

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        {imageSource ? (
          <Image source={imageSource} style={styles.image} />
        ) : (
          <View style={styles.placeholder} />
        )}
      </View>
      <View style={styles.infoContainer}>
        <Text variant="titleMedium" color="onSurface" numberOfLines={1}>
          {name}
        </Text>
        <Text variant="bodyMedium" color="textSecondary">
          {category}
        </Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.ratingContainer}>
            <MaterialIcons name="star" size={16} color={colors.secondary} />
            <Text variant="labelMedium" color="onSurface" style={styles.ratingText}>
              {rating.toFixed(1)} <Text variant="bodySmall" color="textSecondary">({reviews})</Text>
            </Text>
          </View>
          
          {distance !== undefined && (
            <View style={styles.distanceContainer}>
              <MaterialIcons name="location-on" size={16} color={colors.outline} />
              <Text variant="labelMedium" color="textSecondary" style={styles.distanceText}>
                {distance.toFixed(1)} km
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    flexDirection: "row",
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  imageContainer: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.md,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    width: "100%",
    height: "100%",
    backgroundColor: colors.surfaceContainer,
  },
  infoContainer: {
    flex: 1,
    marginLeft: spacing.md,
    justifyContent: "center",
  },
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.xs,
    gap: spacing.md,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    marginLeft: spacing.xxs,
  },
  distanceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  distanceText: {
    marginLeft: spacing.xxs,
  },
});
