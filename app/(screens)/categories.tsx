import React, { useState } from "react";
import { View, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Platform, TextInput, Pressable, Image } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "convex/react";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { getCategoryStyle } from "../../components/CategoryIcons";
import { EmptyState } from "../../components/ui/EmptyState";
import { colors, spacing, borderRadius } from "../../lib/theme";
import { Header } from "../../components/ui/Header";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function BouncyCategoryCard({ item, onPress }: { item: any; onPress: () => void }) {
  const scale = useSharedValue(1);
  const style = getCategoryStyle(item.title);

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 12, stiffness: 90 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 90 });
  };

  return (
    <AnimatedPressable
      style={[styles.card, useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <View style={[styles.iconBox, { backgroundColor: style.bgColor }]}>
        {style.image ? (
          <Image source={style.image} style={styles.iconImage} resizeMode="contain" />
        ) : (
          <MaterialIcons name="home-repair-service" size={32} color={colors.primary} />
        )}
      </View>
      <Text variant="labelMedium" color="onSurface" style={styles.cardName} numberOfLines={1}>
        {item.title}
      </Text>
    </AnimatedPressable>
  );
}

export default function CategoriesScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const categories = useQuery(api.services.searchCategories, { query: search });

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="All Services" showBack />

      <View style={styles.searchContainer}>
        <View style={[styles.searchBar, search.length > 0 && styles.searchBarFocused]}>
          <MaterialIcons name="search" size={24} color={search.length > 0 ? colors.primary : colors.outline} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search services..."
            placeholderTextColor={colors.outline}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <MaterialIcons name="cancel" size={20} color={colors.outline} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={categories || []}
        keyExtractor={(item) => item._id}
        numColumns={3}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <BouncyCategoryCard
            item={item}
            onPress={() => router.push(`/(screens)/category/${item._id}`)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            illustration={require("../../assets/images/empty_search.png")}
            title="No categories found"
            description="Try adjusting your search to find what you're looking for."
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: colors.surface, 
    paddingTop: Platform.OS === "android" ? 40 : 0 
  },
  searchContainer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: borderRadius.md,
    height: 56,
    paddingHorizontal: spacing.md,
    borderWidth: 1.5,
    borderColor: "transparent",
    gap: spacing.sm,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  searchBarFocused: {
    borderColor: colors.primary,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    fontFamily: "Outfit_400Regular",
    color: colors.onSurface,
  },
  grid: { 
    padding: spacing.xl,
    paddingTop: spacing.xs,
  },
  row: { 
    gap: spacing.md, 
    marginBottom: spacing.md 
  },
  card: {
    flex: 1,
    maxWidth: "31%",
    alignItems: "center",
  },
  iconBox: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: borderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.xs,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    padding: spacing.sm,
  },
  iconImage: {
    width: "70%",
    height: "70%",
  },
  cardName: { 
    textAlign: "center",
    fontWeight: "500",
  },
});
