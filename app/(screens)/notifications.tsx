import React from "react";
import { View, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Platform } from "react-native";
import { useQuery, useMutation } from "convex/react";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { colors, spacing, borderRadius } from "../../lib/theme";

export default function NotificationsScreen() {
  const router = useRouter();
  const notifications = useQuery(api.notifications.getNotifications, { limit: 50 });
  const markAsRead = useMutation(api.notifications.markAsRead);
  const markAllAsRead = useMutation(api.notifications.markAllAsRead);

  const handlePress = async (notification: any) => {
    if (!notification.isRead) {
      await markAsRead({ notificationId: notification._id });
    }
    if (notification.link) {
      router.push(notification.link as any);
    }
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead();
  };

  const getNotificationIcon = (title: string) => {
    if (title.toLowerCase().includes("order")) return "receipt";
    if (title.toLowerCase().includes("payment") || title.toLowerCase().includes("wallet")) return "payment";
    if (title.toLowerCase().includes("message") || title.toLowerCase().includes("chat")) return "chat";
    if (title.toLowerCase().includes("review") || title.toLowerCase().includes("rating")) return "star";
    if (title.toLowerCase().includes("booking")) return "event";
    return "notifications";
  };

  const getNotificationColor = (title: string) => {
    if (title.toLowerCase().includes("order")) return colors.primary;
    if (title.toLowerCase().includes("payment") || title.toLowerCase().includes("wallet")) return "#4caf50";
    if (title.toLowerCase().includes("message") || title.toLowerCase().includes("chat")) return colors.secondary;
    if (title.toLowerCase().includes("review") || title.toLowerCase().includes("rating")) return colors.starRating;
    if (title.toLowerCase().includes("booking")) return "#ff9800";
    return colors.outline;
  };

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.notificationCard, !item.isRead && styles.unreadCard]}
      onPress={() => handlePress(item)}
    >
      <View style={[styles.iconContainer, { backgroundColor: getNotificationColor(item.title) + "20" }]}>
        <MaterialIcons name={getNotificationIcon(item.title) as any} size={24} color={getNotificationColor(item.title)} />
      </View>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text variant="titleMedium" color="onSurface" numberOfLines={1} style={{ flex: 1 }}>
            {item.title}
          </Text>
          {!item.isRead && <View style={styles.unreadDot} />}
        </View>
        <Text variant="bodySmall" color="textSecondary" numberOfLines={2}>
          {item.body}
        </Text>
        <Text variant="bodySmall" color="outline" style={styles.timeText}>
          {formatTimeAgo(item.createdAt)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
        </TouchableOpacity>
        <Text variant="titleLarge">Notifications</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={handleMarkAllRead}>
            <Text variant="labelMedium" color="primary">Mark all read</Text>
          </TouchableOpacity>
        )}
        {unreadCount === 0 && <View style={{ width: 80 }} />}
      </View>

      <FlatList
        data={notifications || []}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialIcons name="notifications-none" size={48} color={colors.outlineVariant} />
            <Text variant="titleMedium" color="onSurface">No notifications</Text>
            <Text variant="bodyMedium" color="onSurfaceVariant">
              You'll see updates about your orders and messages here
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function formatTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface, paddingTop: Platform.OS === "android" ? 40 : 0 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.xl, paddingBottom: spacing.md, borderBottomWidth: 1, borderColor: colors.outlineVariant },
  backBtn: { padding: spacing.sm },
  list: { padding: spacing.xl },
  notificationCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
    gap: spacing.md,
  },
  unreadCard: {
    backgroundColor: colors.surfaceContainerLowest,
    marginHorizontal: -spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
  },
  iconContainer: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  content: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs, marginBottom: spacing.xxs },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  timeText: { marginTop: spacing.xxs },
  empty: { padding: spacing.xxl, alignItems: "center", gap: spacing.sm },
});
