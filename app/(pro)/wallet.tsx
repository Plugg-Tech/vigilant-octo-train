import React, { useState } from "react";
import { View, StyleSheet, FlatList, SafeAreaView, Platform, ActivityIndicator, TouchableOpacity, Alert, TextInput } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { colors, spacing, borderRadius } from "../../lib/theme";
import { PaystackModal } from "../../components/PaystackModal";

export default function WalletScreen() {
  const wallet = useQuery(api.wallet.getWallet);
  const transactions = useQuery(api.wallet.getWalletTransactions, { limit: 30 });
  const getOrCreateWallet = useMutation(api.wallet.getOrCreateWallet);
  const creditWallet = useMutation(api.wallet.creditWallet);
  const createWithdrawal = useMutation(api.wallet.createWithdrawal);

  const [showFund, setShowFund] = useState(false);
  const [fundAmount, setFundAmount] = useState("");
  const [showPaystack, setShowPaystack] = useState(false);
  const [pendingAmount, setPendingAmount] = useState(0);

  const user = useQuery(api.users.getCurrentUser);

  const handleFundWallet = () => {
    const amount = parseInt(fundAmount.replace(/[^0-9]/g, ""), 10);
    if (!amount || amount < 100) {
      Alert.alert("Invalid Amount", "Minimum fund amount is ₦100");
      return;
    }
    setPendingAmount(amount);
    setShowPaystack(true);
  };

  const handlePaystackSuccess = async (res: any) => {
    try {
      const walletId = await getOrCreateWallet();
      await creditWallet({
        walletId,
        amount: pendingAmount,
        description: `Wallet funding via Paystack (${res.reference})`,
        reference: res.reference,
      });
      setShowPaystack(false);
      setFundAmount("");
      Alert.alert("Success", `₦${pendingAmount.toLocaleString()} has been added to your wallet`);
    } catch {
      Alert.alert("Error", "Payment was successful but wallet update failed. Contact support.");
    }
  };

  const handleWithdraw = () => {
    Alert.alert(
      "Withdraw Funds",
      "Withdrawals are processed within 24 hours to your registered bank account.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue",
          onPress: async () => {
            try {
              const amount = wallet?.balance ?? 0;
              if (amount < 1000) {
                Alert.alert("Insufficient", "Minimum withdrawal is ₦1,000");
                return;
              }
              await createWithdrawal({ amount });
              Alert.alert("Success", "Withdrawal request submitted");
            } catch (e: any) {
              Alert.alert("Error", e.message);
            }
          },
        },
      ]
    );
  };

  const formatAmount = (text: string) => {
    const nums = text.replace(/[^0-9]/g, "");
    if (nums) {
      setFundAmount(parseInt(nums, 10).toLocaleString());
    } else {
      setFundAmount("");
    }
  };

  const renderTransaction = ({ item }: { item: any }) => (
    <View style={styles.transactionItem}>
      <View style={[styles.iconContainer, { backgroundColor: item.type === "credit" ? "#4caf5020" : "#f4433620" }]}>
        <MaterialIcons
          name={item.type === "credit" ? "arrow-downward" : "arrow-upward"}
          size={24}
          color={item.type === "credit" ? "#4caf50" : "#f44336"}
        />
      </View>
      <View style={styles.transactionDetails}>
        <Text variant="titleMedium" style={{ fontWeight: "bold" }}>{item.description}</Text>
        <Text variant="bodySmall" color="textSecondary" style={{ marginTop: 4, fontWeight: "600" }}>
          {new Date(item.createdAt).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })}
        </Text>
      </View>
      <Text
        variant="titleMedium"
        style={{ color: item.type === "credit" ? "#4caf50" : colors.onSurface, fontWeight: "900" }}
      >
        {item.type === "credit" ? "+" : "-"}₦{item.amount.toLocaleString()}
      </Text>
    </View>
  );

  if (wallet === undefined) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary, paddingTop: Platform.OS === "android" ? 40 : 0 }}>
      <View style={styles.header}>
        <Text variant="headlineMedium" color="onPrimary" style={{ fontWeight: "900", fontSize: 32 }}>Wallet</Text>
      </View>

      <View style={{ flex: 1, backgroundColor: colors.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: spacing.md, paddingTop: spacing.xl }}>
        <View style={styles.balanceCard}>
          <Text variant="bodyLarge" style={{ color: colors.actionPrimary, fontWeight: "800" }}>Available Balance</Text>
          <Text variant="displayMedium" color="onPrimary" style={styles.balanceText}>
            ₦{(wallet?.balance ?? 0).toLocaleString()}
          </Text>
          <View style={styles.actionRow}>
            <Button
              label="Fund Wallet"
              variant="primary"
              style={styles.actionBtn}
              onPress={() => setShowFund(true)}
            />
            <Button
              label="Withdraw"
              variant="outline"
              textColor={colors.actionPrimary}
              style={[styles.actionBtn, { borderColor: colors.actionPrimary, borderWidth: 2 }]}
              onPress={handleWithdraw}
            />
          </View>
        </View>

        <View style={styles.transactionsSection}>
          <Text variant="titleLarge" style={styles.sectionTitle}>Recent Transactions</Text>
        <FlatList
          data={transactions ?? []}
          keyExtractor={(item) => item._id}
          renderItem={renderTransaction}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialIcons name="receipt-long" size={48} color={colors.outline} />
              <Text variant="bodyLarge" color="textSecondary" style={styles.emptyText}>
                No transactions yet
              </Text>
              <Text variant="bodySmall" color="textSecondary">
                Fund your wallet to get started
              </Text>
            </View>
          }
        />
      </View>
      </View>

      {showFund && (
        <View style={styles.fundOverlay}>
          <View style={styles.fundCard}>
            <Text variant="titleLarge" style={styles.fundTitle}>Fund Wallet</Text>
            <Text variant="bodyMedium" color="textSecondary" style={styles.fundSubtitle}>
              Enter amount to add to your wallet
            </Text>

            <View style={styles.amountInput}>
              <Text variant="headlineSmall" style={styles.currencySign}>₦</Text>
              <View style={styles.amountField}>
                <TextInput
                  value={fundAmount}
                  onChangeText={formatAmount}
                  placeholder="0"
                  keyboardType="numeric"
                  placeholderTextColor={colors.outline}
                  style={styles.amountTextInput}
                />
              </View>
            </View>

            <View style={styles.quickAmounts}>
              {[500, 1000, 2000, 5000].map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={styles.quickBtn}
                  onPress={() => setFundAmount(amt.toLocaleString())}
                >
                  <Text variant="bodyMedium">₦{amt.toLocaleString()}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.fundActions}>
              <Button
                label="Cancel"
                variant="secondary"
                style={styles.fundBtn}
                onPress={() => { setShowFund(false); setFundAmount(""); }}
              />
              <Button
                label="Fund Now"
                variant="primary"
                style={styles.fundBtn}
                onPress={handleFundWallet}
              />
            </View>
          </View>
        </View>
      )}

      {user?.email && (
        <PaystackModal
          visible={showPaystack}
          onClose={() => setShowPaystack(false)}
          onSuccess={handlePaystackSuccess}
          onCancel={() => setShowPaystack(false)}
          amount={pendingAmount}
          email={user.email}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface, paddingTop: Platform.OS === "android" ? 40 : 0 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.md },
  balanceCard: { 
    backgroundColor: colors.primary, 
    marginHorizontal: spacing.xl, 
    padding: spacing.xl, 
    borderRadius: 16, 
    marginBottom: spacing.xl,
  },
  balanceText: { marginTop: spacing.xs, marginBottom: spacing.lg, fontWeight: "900" },
  actionRow: { flexDirection: "row", gap: spacing.md },
  actionBtn: { flex: 1 },
  transactionsSection: { flex: 1, backgroundColor: colors.surface, paddingHorizontal: spacing.xl },
  sectionTitle: { marginBottom: spacing.lg, fontWeight: "900" },
  list: { paddingBottom: spacing.xxxl },
  transactionItem: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: 16, 
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  iconContainer: { width: 48, height: 48, borderRadius: 16, justifyContent: "center", alignItems: "center", marginRight: spacing.md },
  transactionDetails: { flex: 1 },
  emptyContainer: { alignItems: "center", paddingVertical: spacing.xxl * 2 },
  emptyText: { marginTop: spacing.md, marginBottom: spacing.xs, fontWeight: "bold" },
  fundOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", zIndex: 100 },
  fundCard: { backgroundColor: colors.surface, margin: spacing.xl, padding: spacing.xl, borderRadius: 16, borderWidth: 1, borderColor: colors.outlineVariant, width: "90%" },
  fundTitle: { marginBottom: spacing.xs, fontWeight: "900" },
  fundSubtitle: { marginBottom: spacing.xl },
  amountInput: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: spacing.xl },
  currencySign: { fontSize: 32, fontWeight: "700", color: colors.primary, marginRight: spacing.sm },
  amountField: { borderBottomWidth: 2, borderBottomColor: colors.primary, minWidth: 120 },
  amountTextInput: {
    fontSize: 32,
    fontWeight: "900",
    color: colors.onSurface,
    backgroundColor: "transparent",
    width: "100%",
    textAlign: "center",
  },
  quickAmounts: { flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.xl },
  quickBtn: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: 16, borderWidth: 2, borderColor: colors.outlineVariant, backgroundColor: colors.surfaceContainerHigh },
  fundActions: { flexDirection: "row", gap: spacing.md },
  fundBtn: { flex: 1 },
});
