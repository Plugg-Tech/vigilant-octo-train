import React, { useState, useCallback, useMemo } from "react";
import { View, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Platform, Alert } from "react-native";
import { useQuery, useMutation } from "convex/react";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { colors, spacing, borderRadius } from "../../lib/theme";

const getStatusColor = (status: string) => {
  switch (status) {
    case "pending": return colors.secondary;
    case "accepted": return colors.primary;
    case "in_progress": return "#ff9800";
    case "completed": return "#4caf50";
    case "cancelled": return colors.error;
    default: return colors.outline;
  }
};

export default function RequestsScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<"new" | "active" | "completed">("new");
  const orders = useQuery(api.orders.getProOrders) || [];
  const updateStatus = useMutation(api.orders.updateOrderStatus);

  const newRequests = useMemo(() => orders.filter((o) => o.status === "pending"), [orders]);
  const activeJobs = useMemo(() => orders.filter((o) => o.status === "accepted" || o.status === "in_progress"), [orders]);
  const completedJobs = useMemo(() => orders.filter((o) => o.status === "completed"), [orders]);

  const displayOrders = tab === "new" ? newRequests : tab === "active" ? activeJobs : completedJobs;

  const handleAccept = useCallback((orderId: any) => {
    Alert.alert(
      "Accept Job",
      "Are you sure you want to accept this job? Once accepted, a chat will open with the client.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Accept", 
          onPress: async () => {
            try {
              await updateStatus({ orderId, status: "accepted" });
            } catch (e: any) {
              Alert.alert("Error", e.message);
            }
          }
        }
      ]
    );
  }, [updateStatus]);

  const handleDecline = useCallback((orderId: any) => {
    Alert.alert(
      "Decline Job",
      "Are you sure you want to decline? The client's Escrow will be refunded.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Decline", 
          style: "destructive",
          onPress: async () => {
            try {
              await updateStatus({ orderId, status: "cancelled" });
            } catch (e: any) {
              Alert.alert("Error", e.message);
            }
          }
        }
      ]
    );
  }, [updateStatus]);

  const handleStart = useCallback(async (orderId: any) => {
    try {
      await updateStatus({ orderId, status: "in_progress" });
    } catch (e: any) {
      alert(e.message);
    }
  }, [updateStatus]);

  const handleComplete = useCallback(async (orderId: any) => {
    try {
      await updateStatus({ orderId, status: "completed" });
    } catch (e: any) {
      alert(e.message);
    }
  }, [updateStatus]);

  const renderItem = useCallback(({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/(screens)/order/${item._id}` as any)}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        <View style={styles.categoryBadge}>
          <Text variant="labelSmall" style={{ color: colors.primary, fontWeight: "900" }}>
            {item.categoryName || "Service"}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "20" }]}>
          <Text variant="labelSmall" style={{ color: getStatusColor(item.status), fontWeight: "bold" }}>
            {item.status.replace("_", " ").toUpperCase()}
          </Text>
        </View>
      </View>

      <Text variant="bodyLarge" color="onSurface" style={styles.desc} numberOfLines={2}>
        {item.description || "No description provided."}
      </Text>

      <View style={styles.infoRow}>
        <MaterialIcons name="location-pin" size={16} color={colors.onSurfaceVariant} />
        <Text variant="bodySmall" color="onSurfaceVariant" style={{ marginLeft: 4 }}>
          {item.address || "Client location"}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <MaterialIcons name="schedule" size={16} color={colors.onSurfaceVariant} />
        <Text variant="bodySmall" color="onSurfaceVariant" style={{ marginLeft: 4 }}>
          {new Date(item.scheduledAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
        </Text>
      </View>

      <View style={styles.footerRow}>
        <View>
          <Text variant="headlineSmall" color="primary" style={{ fontWeight: "900" }}>
            ₦{item.amountNaira?.toLocaleString()}
          </Text>
          {item.status === "pending" && (
            <View style={styles.escrowBadge}>
              <MaterialIcons name="lock" size={12} color="#4caf50" />
              <Text variant="labelSmall" style={{ color: "#4caf50", marginLeft: 4, fontWeight: "bold" }}>Escrow Secured</Text>
            </View>
          )}
        </View>
      </View>

      {tab === "new" && (
        <View style={styles.actions}>
          <Button label="Decline" variant="outline" onPress={() => handleDecline(item._id)} style={styles.actionBtn} />
          <View style={{ width: spacing.md }} />
          <Button label="Accept" onPress={() => handleAccept(item._id)} style={styles.actionBtn} />
        </View>
      )}

      {tab === "active" && (
        <View style={styles.actions}>
          {item.status === "accepted" && (
            <Button label="Start Job" onPress={() => handleStart(item._id)} style={{ flex: 1 }} />
          )}
          {item.status === "in_progress" && (
            <Button label="Mark Complete" onPress={() => handleComplete(item._id)} style={{ flex: 1 }} />
          )}
        </View>
      )}
    </TouchableOpacity>
  ), [router, tab, handleAccept, handleDecline, handleStart, handleComplete]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary, paddingTop: Platform.OS === "android" ? 40 : 0 }}>
      <View style={styles.header}>
        <Text variant="headlineMedium" color="onPrimary" style={{ fontWeight: "900", fontSize: 32 }}>Requests</Text>
      </View>

      <View style={{ flex: 1, backgroundColor: colors.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: spacing.md }}>
        <View style={styles.tabs}>
          <TouchableOpacity style={[styles.tab, tab === "new" && styles.activeTab]} onPress={() => setTab("new")}>
            <Text variant="labelLarge" style={{ color: tab === "new" ? colors.primary : colors.onSurfaceVariant, fontWeight: tab === "new" ? "900" : "600" }}>
              New ({newRequests.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, tab === "active" && styles.activeTab]} onPress={() => setTab("active")}>
            <Text variant="labelLarge" style={{ color: tab === "active" ? colors.primary : colors.onSurfaceVariant, fontWeight: tab === "active" ? "900" : "600" }}>
              Active ({activeJobs.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, tab === "completed" && styles.activeTab]} onPress={() => setTab("completed")}>
            <Text variant="labelLarge" style={{ color: tab === "completed" ? colors.primary : colors.onSurfaceVariant, fontWeight: tab === "completed" ? "900" : "600" }}>
              Done ({completedJobs.length})
            </Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={displayOrders}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          renderItem={renderItem}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialIcons name="inbox" size={48} color={colors.outlineVariant} style={{ marginBottom: spacing.md }} />
              <Text variant="titleMedium" color="onSurfaceVariant" style={{ fontWeight: "bold" }}>
                {tab === "new" ? "No new requests yet" : tab === "active" ? "No active jobs right now" : "No completed jobs"}
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F2F2F7", paddingTop: Platform.OS === "android" ? 40 : 0 },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.md },
  tabs: { flexDirection: "row", paddingHorizontal: spacing.md, paddingTop: spacing.md, borderBottomWidth: 1, borderColor: colors.outlineVariant },
  tab: { flex: 1, alignItems: "center", paddingVertical: spacing.md },
  activeTab: { borderBottomWidth: 3, borderColor: colors.primary },
  list: { padding: spacing.xl, paddingBottom: 100 },
  card: { 
    backgroundColor: colors.surface, 
    padding: spacing.lg, 
    borderRadius: 16, 
    marginBottom: spacing.md, 
    borderWidth: 1, 
    borderColor: colors.outlineVariant 
  },
  headerRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.sm },
  title: { fontWeight: "bold", flex: 1, marginRight: spacing.sm },
  price: { fontWeight: "900", color: colors.primary },
  detailsRow: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  address: { marginLeft: 4, flex: 1 },
  actions: { flexDirection: "row", gap: spacing.md, marginTop: spacing.md },
  actionBtn: { flex: 1 },
  empty: { padding: spacing.xxl, alignItems: "center", justifyContent: "center", marginTop: 40 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm },
  categoryBadge: { backgroundColor: colors.primaryContainer, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: 8 },
  statusBadge: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: 8 },
  desc: { marginBottom: spacing.sm },
  infoRow: { flexDirection: "row", alignItems: "center", marginTop: spacing.xs },
  footerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.sm },
  escrowBadge: { flexDirection: "row", alignItems: "center", marginTop: spacing.xs },
});
