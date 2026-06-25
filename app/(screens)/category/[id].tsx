import React from "react";
import { View, StyleSheet, FlatList, SafeAreaView, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Header } from "../../../components/ui/Header";
import { ProCard } from "../../../components/ProCard";
import { EmptyState } from "../../../components/ui/EmptyState";
import { colors, spacing } from "../../../lib/theme";

export default function CategoryScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const categories = useQuery(api.services.getCategories);
  const category = categories?.find((c: any) => c._id === id);
  const categoryPros = useQuery(api.services.getProsByCategory, { categoryId: id as any });

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title={category?.title || "Category"} showBack />

      <FlatList
        data={categoryPros || []}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <ProCard
              id={item._id}
              name={item.fullName || "Unnamed Pro"}
              category={category?.title || "Service"}
              rating={item.rating || 0}
              reviews={item.jobsCompleted || 0}
              distance={0}
              onPress={(proId) => router.push(`/(screens)/pro/${proId}`)}
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            illustration={require("../../../assets/images/empty_search.png")}
            title="No pros found"
            description="There are currently no pros available in this category."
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
    paddingTop: Platform.OS === "android" ? 40 : 0,
  },
  listContent: {
    padding: spacing.xl,
    paddingTop: spacing.lg,
  },
  cardWrapper: {
    marginBottom: spacing.md,
  },
});
