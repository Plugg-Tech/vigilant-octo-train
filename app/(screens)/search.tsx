import React, { useState, useCallback, useEffect } from "react";
import { View, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Platform, ActivityIndicator, Image } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "convex/react";
import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Text } from "../../components/ui/Text";
import { SearchBar } from "../../components/ui/SearchBar";
import { ProCard } from "../../components/ProCard";
import { getCategoryStyle } from "../../components/CategoryIcons";
import { colors, spacing, borderRadius } from "../../lib/theme";
import { useLocation } from "../../lib/useLocation";

const RECENT_SEARCHES_KEY = "recent_searches";
const MAX_RECENT = 8;

export default function SearchScreen() {
  const router = useRouter();
  const { location } = useLocation();
  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = useQuery(api.services.getCategories);

  const searchResults = useQuery(
    api.services.searchPros,
    query.trim().length > 0
      ? { query: query.trim(), limit: 20, categoryId: (selectedCategory || undefined) as Id<"categories"> | undefined }
      : "skip"
  );

  const categoryPros = useQuery(
    api.services.searchPros,
    query.trim().length === 0 && selectedCategory
      ? { query: "", categoryId: selectedCategory as Id<"categories">, limit: 20 }
      : "skip"
  );

  const topPros = useQuery(
    api.services.getTopPros,
    query.trim().length === 0 && !selectedCategory ? { limit: 10 } : "skip"
  );

  useEffect(() => {
    loadRecentSearches();
  }, []);

  const loadRecentSearches = async () => {
    try {
      const stored = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
      if (stored) setRecentSearches(JSON.parse(stored));
    } catch {}
  };

  const saveRecentSearch = async (term: string) => {
    if (!term.trim()) return;
    const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(0, MAX_RECENT);
    setRecentSearches(updated);
    await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const clearRecentSearches = async () => {
    setRecentSearches([]);
    await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
  };

  const handleSearch = (text: string) => {
    setQuery(text);
    if (text.trim().length > 2) {
      saveRecentSearch(text.trim());
    }
  };

  const displayResults = query.trim().length > 0
    ? searchResults
    : selectedCategory
    ? categoryPros
    : topPros;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
        </TouchableOpacity>
        <View style={styles.searchWrapper}>
          <SearchBar
            placeholder="Search services or pros..."
            value={query}
            onChangeText={handleSearch}
            readonly={false}
          />
        </View>
      </View>

      {/* Category Filters */}
      {query.trim().length === 0 && (
        <View style={styles.filtersSection}>
          <FlatList
            horizontal
            data={categories || []}
            keyExtractor={(item) => item._id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersList}
            renderItem={({ item }) => {
              const style = getCategoryStyle(item.title);
              return (
                <TouchableOpacity
                  style={[styles.filterChip, selectedCategory === item._id && styles.filterChipActive]}
                  onPress={() => setSelectedCategory(selectedCategory === item._id ? null : item._id)}
                >
                  {style.image ? (
                    <Image source={style.image} style={{ width: 16, height: 16 }} />
                  ) : (
                    <MaterialIcons name="home-repair-service" size={16} color={selectedCategory === item._id ? colors.onPrimary : colors.primary} />
                  )}
                  <Text
                    variant="labelMedium"
                    color={selectedCategory === item._id ? "onPrimary" : "primary"}
                  >
                    {item.title}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      )}

      {/* Recent Searches */}
      {query.trim().length === 0 && !selectedCategory && recentSearches.length > 0 && (
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text variant="labelLarge" color="onSurface">Recent Searches</Text>
            <TouchableOpacity onPress={clearRecentSearches}>
              <Text variant="labelMedium" color="primary">Clear</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.recentChips}>
            {recentSearches.map((term, index) => (
              <TouchableOpacity
                key={index}
                style={styles.recentChip}
                onPress={() => setQuery(term)}
              >
                <MaterialIcons name="history" size={16} color={colors.outline} />
                <Text variant="bodySmall" color="onSurface">{term}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Loading State */}
      {query.trim().length > 0 && searchResults === undefined && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}

      {/* Empty State */}
      {query.trim().length > 0 && searchResults && searchResults.length === 0 && (
        <View style={styles.empty}>
          <MaterialIcons name="search-off" size={48} color={colors.outlineVariant} />
          <Text variant="titleMedium" color="onSurface" style={styles.emptyTitle}>
            No results found
          </Text>
          <Text variant="bodyMedium" color="onSurfaceVariant">
            Try a different search term or browse categories
          </Text>
        </View>
      )}

      <FlatList
        data={(displayResults || []) as any[]}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ProCard
            id={item._id}
            name={item.fullName || "Unnamed Pro"}
            category={(item as any).categoryTitle || "Service"}
            rating={item.rating || 0}
            reviews={item.jobsCompleted || 0}
            distance={(item as any).distance || 0}
            onPress={(id) => router.push(`/(screens)/pro/${id}`)}
          />
        )}
        ListHeaderComponent={
          query.trim().length === 0 && !selectedCategory ? (
            <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.listHeader}>
              Top pros near you
            </Text>
          ) : query.trim().length === 0 && selectedCategory ? (
            <Text variant="bodyMedium" color="onSurfaceVariant" style={styles.listHeader}>
              Browsing by category
            </Text>
          ) : null
        }
        ListEmptyComponent={
          query.trim().length === 0 && selectedCategory ? (
            <View style={styles.empty}>
              <MaterialIcons name="people" size={48} color={colors.outlineVariant} />
              <Text variant="titleMedium" color="onSurface">No pros in this category</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface, paddingTop: Platform.OS === "android" ? 40 : 0 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.md, paddingBottom: spacing.md, gap: spacing.sm },
  backBtn: { padding: spacing.sm },
  searchWrapper: { flex: 1 },
  filtersSection: { paddingBottom: spacing.md },
  filtersList: { paddingHorizontal: spacing.xl, gap: spacing.sm },
  filterChip: { flexDirection: "row", alignItems: "center", gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.full, backgroundColor: colors.surfaceContainerLowest, borderWidth: 1.5, borderColor: colors.outlineVariant },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  recentSection: { paddingHorizontal: spacing.xl, paddingBottom: spacing.md },
  recentHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm },
  recentChips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  recentChip: { flexDirection: "row", alignItems: "center", gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.full, backgroundColor: colors.surfaceContainerLowest, borderWidth: 1.5, borderColor: colors.outlineVariant },
  list: { padding: spacing.xl },
  listHeader: { marginBottom: spacing.md },
  loading: { padding: spacing.xxl, alignItems: "center" },
  empty: { flex: 1, justifyContent: "center", alignItems: "center", gap: spacing.md },
  emptyTitle: { marginTop: spacing.sm },
});
