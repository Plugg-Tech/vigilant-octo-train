import React from "react";
import { View, StyleSheet, FlatList, SafeAreaView, Platform } from "react-native";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { colors, spacing, borderRadius } from "../../lib/theme";

export default function ScheduleScreen() {
  const orders = useQuery(api.orders.getProOrders) || [];
  
  // Only show accepted or in progress jobs on schedule
  const scheduledJobs = orders
    .filter(o => o.status === "accepted" || o.status === "in_progress")
    .sort((a, b) => a.scheduledAt - b.scheduledAt);

  const renderItem = ({ item }: { item: any }) => {
    const date = new Date(item.scheduledAt);
    const isAccepted = item.status === "accepted";
    const statusColor = isAccepted ? "#4caf5020" : "#2196f320";
    const statusTextColor = isAccepted ? "#4caf50" : "#2196f3";

    return (
      <View style={[styles.card, { borderColor: isAccepted ? "#4caf5050" : "#2196f350" }]}>
        <View style={styles.timeCol}>
          <Text variant="titleMedium" style={{ fontWeight: "900", color: statusTextColor }}>
            {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
          <Text variant="labelSmall" color="textSecondary" style={{ fontWeight: "bold", marginTop: 4 }}>
            {date.toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.detailsCol}>
          <Text variant="titleLarge" style={{ fontWeight: "bold" }}>{item.categoryName || "Service"}</Text>
          <Text variant="bodyMedium" color="textSecondary" style={{ marginTop: 4 }}>
            {item.clientLat?.toFixed(4)}, {item.clientLng?.toFixed(4)}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text variant="labelSmall" style={{ color: statusTextColor, fontWeight: "bold" }}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary, paddingTop: Platform.OS === "android" ? 40 : 0 }}>
      <View style={styles.header}>
        <Text variant="headlineMedium" color="onPrimary" style={{ fontWeight: "900", fontSize: 32 }}>Schedule</Text>
      </View>

      <View style={{ flex: 1, backgroundColor: colors.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: spacing.md, paddingTop: spacing.md }}>
        <FlatList
          data={scheduledJobs}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          renderItem={renderItem}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text variant="bodyLarge" color="textSecondary" style={{ fontWeight: "bold" }}>No upcoming jobs scheduled.</Text>
            </View>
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
  card: { 
    flexDirection: "row", 
    backgroundColor: colors.surface, 
    borderRadius: 16, 
    borderWidth: 1, 
    marginBottom: spacing.md, 
    overflow: "hidden" 
  },
  timeCol: { padding: spacing.lg, alignItems: "center", justifyContent: "center", minWidth: 100 },
  divider: { width: 1, backgroundColor: colors.outlineVariant, marginVertical: spacing.md },
  detailsCol: { padding: spacing.lg, flex: 1, justifyContent: "center" },
  statusBadge: { alignSelf: "flex-start", paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: 8, marginTop: spacing.sm },
  empty: { padding: spacing.xxl, alignItems: "center", justifyContent: "center", marginTop: 40 },
});
