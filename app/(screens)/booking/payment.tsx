import React, { useState } from "react";
import { View, StyleSheet, SafeAreaView, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import Animated, { FadeInDown } from "react-native-reanimated";
import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Text } from "../../../components/ui/Text";
import { Button } from "../../../components/ui/Button";
import { colors, spacing, borderRadius } from "../../../lib/theme";

export default function PaymentScreen() {
  const { orderId, amount } = useLocalSearchParams();
  const router = useRouter();
  
  const initiateEscrow = useMutation(api.payments.initiateEscrow);
  const currentUser = useQuery(api.users.getCurrentUser);
  const order = useQuery(api.orders.getOrderById, { orderId: orderId as Id<"orders"> });

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  const numericAmount = parseFloat(amount as string) || 0;

  const handlePayment = async () => {
    setIsProcessing(true);
    setError("");

    try {
      // 1. Simulate payment delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // 2. Initiate Escrow in the backend
      await initiateEscrow({
        orderId: orderId as Id<"orders">,
        amount: numericAmount,
        paystackRef: `simulated_tx_${Date.now()}`,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // 3. Navigate to Success Screen
      router.replace(`/(screens)/booking/success?orderId=${orderId}`);
      
    } catch (err: any) {
      setError(err.message || "Payment failed");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setIsProcessing(false);
    }
  };

  if (!order) return null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <MaterialIcons name="lock" size={20} color={colors.primary} />
        <Text variant="titleMedium" style={{ fontWeight: "bold", marginLeft: 8 }}>Secure Escrow</Text>
      </View>

      <Animated.View entering={FadeInDown.springify()} style={styles.content}>
        <View style={styles.amountCard}>
          <Text variant="labelLarge" color="onSurfaceVariant">Total Amount</Text>
          <Text variant="displayMedium" color="primary" style={{ fontWeight: "900", marginVertical: spacing.sm }}>
            ₦{numericAmount.toLocaleString()}
          </Text>
          <View style={styles.badgeRow}>
            <MaterialIcons name="shield" size={16} color="#4caf50" />
            <Text variant="labelMedium" style={{ color: "#4caf50", marginLeft: 4, fontWeight: "bold" }}>
              Money is held safely until job is done
            </Text>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text variant="bodyLarge" color="onSurfaceVariant">Service</Text>
            <Text variant="titleMedium" style={{ fontWeight: "bold" }}>{order.categoryName}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.detailRow}>
            <Text variant="bodyLarge" color="onSurfaceVariant">Date</Text>
            <Text variant="titleMedium" style={{ fontWeight: "bold" }}>
              {new Date(order.scheduledAt).toLocaleDateString()}
            </Text>
          </View>
        </View>

        {/* Simulated Wallet Option */}
        <View style={styles.walletOption}>
          <View style={styles.walletIcon}>
            <MaterialIcons name="account-balance-wallet" size={24} color={colors.onPrimary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium" style={{ fontWeight: "bold" }}>Pay with Plugg Wallet</Text>
            <Text variant="bodyMedium" color="onSurfaceVariant">Instant transfer</Text>
          </View>
          <MaterialIcons name="radio-button-checked" size={24} color={colors.primary} />
        </View>

        {error ? <Text color="error" style={styles.errorText}>{error}</Text> : null}
      </Animated.View>

      <View style={styles.footer}>
        <Text variant="bodySmall" color="onSurfaceVariant" style={{ textAlign: "center", marginBottom: spacing.md }}>
          By paying, you agree to our Escrow Terms of Service.
        </Text>
        <Button 
          label={`Pay ₦${numericAmount.toLocaleString()}`} 
          onPress={handlePayment} 
          loading={isProcessing} 
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  content: {
    padding: spacing.xl,
  },
  amountCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: spacing.xl,
    alignItems: "center",
    marginBottom: spacing.xl,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    marginTop: spacing.sm,
  },
  detailsCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.outlineVariant,
    marginVertical: spacing.xs,
  },
  walletOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  walletIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  errorText: {
    textAlign: "center",
    marginTop: spacing.md,
    fontWeight: "bold",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: Platform.OS === "ios" ? 34 : spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
});
