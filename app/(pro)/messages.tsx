import React, { useCallback, useState } from "react";
import { View, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Platform, RefreshControl, Pressable } from "react-native";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { Header } from "../../components/ui/Header";
import { EmptyState } from "../../components/ui/EmptyState";
import { colors, spacing } from "../../lib/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function ConversationCard({ item, index, router }: { item: any; index: number; router: any }) {
  const scale = useSharedValue(1);
  
  return (
    <Animated.View entering={FadeInDown.springify().damping(18).delay(index * 100)}>
      <AnimatedPressable
        style={[styles.conversationCard, useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push(`/(screens)/chat/${item.conversation._id}`);
        }}
        onPressIn={() => (scale.value = withSpring(0.97, { damping: 12, stiffness: 90 }))}
        onPressOut={() => (scale.value = withSpring(1, { damping: 12, stiffness: 90 }))}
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
      </AnimatedPressable>
    </Animated.View>
  );
}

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
    <ConversationCard item={item} index={index} router={router} />
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary, paddingTop: Platform.OS === "android" ? 40 : 0 }}>
      <View style={styles.header}>
        <Text variant="headlineMedium" color="onPrimary" style={{ fontWeight: "900", fontSize: 32 }}>Messages</Text>
      </View>

      <View style={{ flex: 1, backgroundColor: colors.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: spacing.md, paddingTop: spacing.md }}>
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
                description="When clients contact you, your messages will appear here."
              />
            ) : null
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface, paddingTop: Platform.OS === "android" ? 40 : 0 },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.md },
  list: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  conversationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    marginBottom: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 20, // Chunky avatar
    backgroundColor: colors.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
    justifyContent: "center",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  name: {
    flex: 1,
    fontWeight: "bold",
  },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: spacing.xs,
  },
  chevronBox: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: colors.secondaryContainer,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: spacing.sm,
  },
});
