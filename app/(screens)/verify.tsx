import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Platform, Image, Alert } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import * as ImagePicker from "expo-image-picker";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Skeleton } from "../../components/ui/Skeleton";
import { Icons } from "../../components/Icons";
import { colors, spacing, borderRadius } from "../../lib/theme";

export default function VerifyScreen() {
  const router = useRouter();
  const [idType, setIdType] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [idImageUri, setIdImageUri] = useState<string | null>(null);
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submitVerification = useMutation(api.verification.submitVerification);
  const generateUploadUrl = useMutation(api.storage.generateUploadUrl);
  const verification = useQuery(api.verification.getMyVerification);

  const pickIdImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) setIdImageUri(result.assets[0].uri);
  };

  const pickSelfie = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) setSelfieUri(result.assets[0].uri);
  };

  const uploadImage = async (uri: string): Promise<string> => {
    const uploadUrl = await generateUploadUrl();
    const response = await fetch(uri);
    const blob = await response.blob();
    const uploadResult = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: blob,
    });
    const { storageId } = await uploadResult.json();
    return storageId;
  };

  const handleSubmit = async () => {
    if (!idType.trim()) {
      Alert.alert("Error", "Please enter ID type");
      return;
    }
    if (!idNumber.trim()) {
      Alert.alert("Error", "Please enter ID number");
      return;
    }
    if (!idImageUri) {
      Alert.alert("Error", "Please upload a photo of your ID");
      return;
    }
    if (!selfieUri) {
      Alert.alert("Error", "Please take a selfie");
      return;
    }

    setLoading(true);
    try {
      const idStorageId = await uploadImage(idImageUri);
      const selfieStorageId = await uploadImage(selfieUri);

      await submitVerification({
        idType: idType.trim(),
        idNumber: idNumber.trim(),
        idPhotoStorageId: idStorageId as any,
        selfiePhotoStorageId: selfieStorageId as any,
      });

      Alert.alert("Success", "Verification submitted! We'll review it within 24 hours.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to submit verification");
    } finally {
      setLoading(false);
    }
  };

  if (verification === undefined) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
          </TouchableOpacity>
          <Text variant="titleLarge">Identity Verification</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Skeleton width="100%" height={100} />
          <Skeleton width="100%" height={60} style={{ marginTop: spacing.xl }} />
          <Skeleton width="100%" height={60} style={{ marginTop: spacing.md }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (verification?.status === "pending") {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
          </TouchableOpacity>
          <Text variant="titleLarge">Verification Pending</Text>
        </View>
        <View style={styles.pendingContainer}>
          <View style={styles.pendingIcon}>
            <MaterialIcons name="hourglass-top" size={48} color={colors.secondary} />
          </View>
          <Text variant="headlineSmall" style={styles.pendingTitle}>Under Review</Text>
          <Text variant="bodyLarge" color="textSecondary" style={styles.pendingDesc}>
            Your verification documents are being reviewed. This usually takes 24 hours.
          </Text>
          <Button label="Back to Home" variant="secondary" onPress={() => router.back()} style={{ width: "100%" }} />
        </View>
      </SafeAreaView>
    );
  }

  if (verification?.status === "approved") {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
          </TouchableOpacity>
          <Text variant="titleLarge">Verified</Text>
        </View>
        <View style={styles.pendingContainer}>
          <View style={[styles.pendingIcon, { backgroundColor: "#E8F5E9" }]}>
            <MaterialIcons name="verified" size={48} color="#4caf50" />
          </View>
          <Text variant="headlineSmall" style={styles.pendingTitle}>You're Verified!</Text>
          <Text variant="bodyLarge" color="textSecondary" style={styles.pendingDesc}>
            Your identity has been verified. You can now accept jobs and build trust with clients.
          </Text>
          <Button label="Back to Home" onPress={() => router.back()} style={{ width: "100%" }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
        </TouchableOpacity>
        <Text variant="titleLarge">Identity Verification</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.infoBanner}>
          <MaterialIcons name="security" size={24} color={colors.primary} />
          <Text variant="bodyMedium" color="onSurface" style={styles.infoText}>
            To keep our community safe, we need to verify your identity. Your data is encrypted and secure.
          </Text>
        </View>

        <Text variant="titleMedium" style={styles.sectionTitle}>ID Information</Text>

        <Input
          label="ID Type"
          placeholder="e.g. NIN, Passport, Driver's License"
          value={idType}
          onChangeText={setIdType}
        />

        <Input
          label="ID Number"
          placeholder="Enter your ID number"
          value={idNumber}
          onChangeText={setIdNumber}
          autoCapitalize="characters"
        />

        <Text variant="titleMedium" style={styles.sectionTitle}>Upload Photos</Text>

        <Text variant="labelMedium" style={styles.imageLabel}>Photo of your ID</Text>
        <TouchableOpacity style={styles.imagePicker} onPress={pickIdImage}>
          {idImageUri ? (
            <Image source={{ uri: idImageUri }} style={styles.previewImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <MaterialIcons name="credit-card" size={32} color={colors.outline} />
              <Text variant="bodySmall" color="textSecondary" style={{ marginTop: spacing.xs }}>
                Tap to upload ID photo
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <Text variant="labelMedium" style={styles.imageLabel}>Selfie with your ID</Text>
        <TouchableOpacity style={styles.imagePicker} onPress={pickSelfie}>
          {selfieUri ? (
            <Image source={{ uri: selfieUri }} style={styles.previewImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <MaterialIcons name="camera-alt" size={32} color={colors.outline} />
              <Text variant="bodySmall" color="textSecondary" style={{ marginTop: spacing.xs }}>
                Take a selfie holding your ID
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.tipsCard}>
          <Text variant="labelMedium" style={styles.tipsTitle}>Photo Tips</Text>
          <View style={styles.tipRow}>
            <Icons.Check size={16} color="#4caf50" />
            <Text variant="bodySmall" color="textSecondary">Make sure all text on the ID is readable</Text>
          </View>
          <View style={styles.tipRow}>
            <Icons.Check size={16} color="#4caf50" />
            <Text variant="bodySmall" color="textSecondary">Use good lighting for your selfie</Text>
          </View>
          <View style={styles.tipRow}>
            <Icons.Check size={16} color="#4caf50" />
            <Text variant="bodySmall" color="textSecondary">Your face and ID should both be clearly visible</Text>
          </View>
        </View>

        <Button
          label={loading ? "Submitting..." : "Submit for Verification"}
          onPress={handleSubmit}
          disabled={!idType || !idNumber || !idImageUri || !selfieUri || loading}
          style={styles.submitBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface, paddingTop: Platform.OS === "android" ? 40 : 0 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.md, paddingBottom: spacing.md, borderBottomWidth: 1, borderColor: colors.outlineVariant, gap: spacing.sm },
  backButton: { padding: spacing.sm },
  content: { padding: spacing.xl },
  pendingContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: spacing.xl, gap: spacing.lg },
  pendingIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: colors.primaryContainer, justifyContent: "center", alignItems: "center" },
  pendingTitle: { textAlign: "center" },
  pendingDesc: { textAlign: "center", marginBottom: spacing.xl },
  infoBanner: { flexDirection: "row", backgroundColor: colors.primaryContainer, padding: spacing.lg, borderRadius: borderRadius.lg, marginBottom: spacing.xl, gap: spacing.md },
  infoText: { flex: 1, lineHeight: 20 },
  sectionTitle: { marginBottom: spacing.md },
  imageLabel: { marginBottom: spacing.xs, marginTop: spacing.md },
  imagePicker: { height: 180, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.outlineVariant, borderStyle: "dashed", overflow: "hidden", marginBottom: spacing.md, justifyContent: "center", alignItems: "center" },
  imagePlaceholder: { alignItems: "center" },
  previewImage: { width: "100%", height: "100%", resizeMode: "cover" },
  tipsCard: { backgroundColor: colors.surfaceContainerLowest, padding: spacing.lg, borderRadius: borderRadius.lg, borderWidth: 1, borderColor: colors.outlineVariant, marginBottom: spacing.xl },
  tipsTitle: { marginBottom: spacing.sm },
  tipRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.xs },
  submitBtn: { marginTop: spacing.md },
});
