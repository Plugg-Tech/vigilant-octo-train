import React, { useCallback, useState } from "react";
import { View, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Platform, RefreshControl } from "react-native";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { Header } from "../../components/ui/Header";
import { EmptyState } from "../../components/ui/EmptyState";
import { colors, spacing, borderRadius } from "../../lib/theme";

export default function MessagesScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const conversations = useQuery(api.chat.getConversations);

  const onRefresh = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 800));
    setRefreshing(false);
  }, []);

  const renderItem = ({ item, index }: { item: any, index: number }) => (
    <Animated.View entering={FadeInDown.springify().damping(18).delay(index * 100)}>
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.conversationCard}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push(`/(screens)/chat/${item.conversation._id}` as any);
        }}
      >
        <View style={styles.avatar}>
          <MaterialIcons name="person" size={28} color={colors.primary} />
        </View>
        
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text variant="titleMedium" color="onSurface" numberOfLines={1} style={styles.name}>
              {item.otherProfile?.fullName || "Unknown"}
            </Text>
            {item.unreadCount > 0 && (
              <View style={styles.badge}>
                <Text variant="labelSmall" color="surface" style={{ fontWeight: "bold" }}>
                  {item.unreadCount}
                </Text>
              </View>
            )}
          </View>
          <Text 
            variant="bodyMedium" 
            color={item.unreadCount > 0 ? "onSurface" : "onSurfaceVariant"} 
            numberOfLines={1}
            style={item.unreadCount > 0 ? { fontWeight: "bold" } : {}}
          >
            {item.lastMessage || "No messages yet"}
          </Text>
        </View>
        
        <View style={styles.chevronBox}>
          <MaterialIcons name="chevron-right" size={20} color={colors.primary} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Messages" />

      <FlatList
        data={conversations || []}
        keyExtractor={(item) => item.conversation._id}
        contentContainerStyle={styles.list}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
        }
        ListEmptyComponent={
          conversations !== undefined ? (
            <EmptyState
              illustration={require("../../assets/images/empty_messages.png")}
              title="No messages"
              description="When you contact pros, your messages will appear here."
            />
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface, paddingTop: Platform.OS === "android" ? 40 : 0 },
  list: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  conversationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryContainer,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  info: { flex: 1, marginRight: spacing.sm },
  nameRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 2 },
  name: { fontWeight: "900", flex: 1, marginRight: spacing.sm },
  badge: {
    backgroundColor: colors.primary,
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  chevronBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceContainerHigh,
    justifyContent: "center",
    alignItems: "center",
  },
});
