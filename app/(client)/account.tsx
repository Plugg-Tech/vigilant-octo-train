import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, Image, Modal, Switch } from "react-native";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { PasswordInput } from "../../components/ui/PasswordInput";
import { colors, spacing, borderRadius } from "../../lib/theme";

function SettingsRow({ icon, title, badge, badgeColor, onPress, hideBorder }: any) {
  return (
    <TouchableOpacity 
      style={[styles.row, !hideBorder && styles.rowBorder]} 
      onPress={() => {
        Haptics.selectionAsync();
        if (onPress) onPress();
      }}
      activeOpacity={0.7}
    >
      <View style={styles.rowLeft}>
        {icon && <MaterialIcons name={icon} size={22} color={colors.onSurface} style={styles.rowIcon} />}
        <Text variant="bodyLarge" color="onSurface">{title}</Text>
      </View>
      <View style={styles.rowRight}>
        {badge && (
          <View style={[styles.badgePill, { borderColor: badgeColor || colors.outlineVariant }]}>
            <Text style={{ fontSize: 12, color: badgeColor || colors.onSurfaceVariant, fontWeight: "600" }}>{badge}</Text>
          </View>
        )}
        <MaterialIcons name="chevron-right" size={20} color={colors.outline} />
      </View>
    </TouchableOpacity>
  );
}

function SettingsSwitchRow({ icon, title, value, onValueChange, hideBorder }: any) {
  return (
    <View style={[styles.row, !hideBorder && styles.rowBorder]}>
      <View style={styles.rowLeft}>
        {icon && <MaterialIcons name={icon} size={22} color={colors.onSurface} style={styles.rowIcon} />}
        <Text variant="bodyLarge" color="onSurface">{title}</Text>
      </View>
      <View style={styles.rowRight}>
        <Switch 
          value={value} 
          onValueChange={(val) => {
            Haptics.selectionAsync();
            onValueChange(val);
          }} 
          trackColor={{ false: colors.outlineVariant, true: colors.primary }}
        />
      </View>
    </View>
  );
}

export default function AccountScreen() {
  const router = useRouter();
  const { signOut } = useAuthActions();
  const currentUser = useQuery(api.users.getCurrentUser);

  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [savingBiometrics, setSavingBiometrics] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync("biometric_login_enabled").then((val) => {
      if (val === "true") setBiometricsEnabled(true);
    });
  }, []);

  const handleToggleBiometrics = async (value: boolean) => {
    if (!value) {
      await SecureStore.deleteItemAsync("biometric_login_enabled");
      await SecureStore.deleteItemAsync("biometric_credentials");
      setBiometricsEnabled(false);
      return;
    }

    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      alert("Biometrics not available or not set up on this device.");
      return;
    }

    // Authenticate once to verify they are the device owner
    const auth = await LocalAuthentication.authenticateAsync({
      promptMessage: "Enable Biometric Login",
    });

    if (auth.success) {
      setShowPasswordModal(true);
    }
  };

  const saveBiometricCredentials = async () => {
    if (!passwordInput.trim()) {
      alert("Please enter your password.");
      return;
    }
    setSavingBiometrics(true);
    try {
      const email = currentUser?.authEmail || currentUser?.email || "";
      await SecureStore.setItemAsync("biometric_credentials", JSON.stringify({ email: email.trim(), password: passwordInput }));
      await SecureStore.setItemAsync("biometric_login_enabled", "true");
      setBiometricsEnabled(true);
      setShowPasswordModal(false);
      setPasswordInput("");
    } catch (e: any) {
      alert("Failed to save biometric credentials.");
    } finally {
      setSavingBiometrics(false);
    }
  };

  const handleLogout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    signOut();
    router.replace("/(auth)/welcome");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Header */}
        <View style={styles.headerContainer}>
          <View style={styles.avatarWrapper}>
            {currentUser?.avatarUrl ? (
              <Image 
                source={{ uri: currentUser.avatarUrl }} 
                style={[styles.squircleAvatar, { resizeMode: "cover" }]} 
              />
            ) : (
              <View style={styles.squircleAvatar}>
                <MaterialIcons name="person" size={48} color={colors.primary} />
              </View>
            )}
            <View style={styles.emojiBadge}>
              <Text style={{ fontSize: 14 }}>😊</Text>
            </View>
          </View>
          
          <Text variant="titleLarge" style={styles.nameText}>
            {currentUser?.fullName || currentUser?.email || "Plugg Member"}
          </Text>
        </View>

        {/* Sections */}
        {currentUser?.role === "pro" && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>Professional</Text>
            <View style={styles.cardGroup}>
              <SettingsRow 
                icon="swap-horiz" 
                title="Switch to Pro Dashboard" 
                hideBorder 
                onPress={() => router.replace("/(pro)/dashboard")} 
              />
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>Security</Text>
          <View style={styles.cardGroup}>
            <SettingsSwitchRow 
              icon="fingerprint" 
              title="Biometric Login" 
              value={biometricsEnabled}
              onValueChange={handleToggleBiometrics}
              hideBorder 
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>Personal</Text>
          <View style={styles.cardGroup}>
            <SettingsRow icon="account-circle" title="Profile Details" onPress={() => router.push("/(screens)/edit-profile")} />
            <SettingsRow icon="location-on" title="Location" onPress={() => router.push("/(screens)/location")} hideBorder />
          </View>
        </View>

        {currentUser?.role === "client" && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>Upgrade</Text>
            <View style={styles.cardGroup}>
              <SettingsRow 
                icon="work-outline" 
                title="Become a Pro" 
                hideBorder 
                onPress={() => router.push("/(auth)/profile-setup?role=pro")} 
              />
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>Support & Legal</Text>
          <View style={styles.cardGroup}>
            <SettingsRow icon="help-outline" title="Help Center" onPress={() => router.push("/(screens)/support")} />
            <SettingsRow icon="description" title="Terms of Service" onPress={() => router.push("/(screens)/terms")} />
            <SettingsRow icon="privacy-tip" title="Privacy Policy" hideBorder onPress={() => router.push("/(screens)/privacy")} />
          </View>
        </View>

        {/* Logout Button */}
        <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.lg }}>
          <Button label="Log out" variant="secondary" onPress={handleLogout} />
        </View>

      </ScrollView>

      {/* Password Prompt Modal */}
      <Modal visible={showPasswordModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg }}>
              <Text variant="titleLarge" style={{ fontWeight: "bold" }}>Verify Password</Text>
              <TouchableOpacity onPress={() => setShowPasswordModal(false)}>
                <MaterialIcons name="close" size={24} color={colors.onSurface} />
              </TouchableOpacity>
            </View>
            <Text variant="bodyMedium" color="onSurfaceVariant" style={{ marginBottom: spacing.xl }}>
              To keep your account secure, please enter the password for <Text style={{ fontWeight: "bold" }}>{currentUser?.authEmail || currentUser?.email}</Text> to enable FaceID.
            </Text>
            <PasswordInput
              label="Password"
              placeholder="Enter your password"
              value={passwordInput}
              onChangeText={setPasswordInput}
            />
            <Button 
              label="Enable Biometrics" 
              onPress={saveBiometricCredentials} 
              loading={savingBiometrics}
              style={{ marginTop: spacing.lg }} 
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF", paddingTop: Platform.OS === "android" ? 40 : 0 },
  scrollContent: { paddingBottom: spacing.xxxl },
  headerContainer: {
    alignItems: "center",
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: spacing.md,
  },
  squircleAvatar: {
    width: 88,
    height: 88,
    borderRadius: 28, // The Squircle look
    backgroundColor: "#FF7043", // Vibrant background for the generic avatar
    justifyContent: "center",
    alignItems: "center",
  },
  emojiBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  nameText: {
    fontWeight: "bold",
    marginBottom: spacing.sm,
  },
  statsRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerHigh,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  statText: {
    fontWeight: "bold",
    fontSize: 13,
    color: colors.onSurface,
  },
  walletPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#9575CD", // Distinct purple
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: 20,
  },
  walletText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 12,
  },
  
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontWeight: "bold",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: "#FAFAFA", // Very subtle off-white for section headers
  },
  cardGroup: {
    backgroundColor: "#FFFFFF",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    backgroundColor: "#FFFFFF",
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceContainerHigh,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowIcon: {
    marginRight: spacing.md,
  },
  rowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: spacing.xl,
    paddingBottom: Platform.OS === "ios" ? 40 : spacing.xl,
  },
});
