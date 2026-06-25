import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, SafeAreaView, KeyboardAvoidingView, Platform, Alert, Image, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useQuery, useMutation } from "convex/react";
import * as ImagePicker from "expo-image-picker";
import { MaterialIcons } from "@expo/vector-icons";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Header } from "../../components/ui/Header";
import { colors, spacing } from "../../lib/theme";

export default function EditProfileScreen() {
  const router = useRouter();
  const currentUser = useQuery(api.users.getCurrentUser);
  const ensureProfile = useMutation(api.users.ensureProfile);
  const generateUploadUrl = useMutation(api.users.generateUploadUrl);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [suburb, setSuburb] = useState("");
  const [state, setState] = useState("");
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName || "");
      setPhone(currentUser.phone || "");
      setSuburb(currentUser.suburb || "");
      setState(currentUser.state || "");
      if (currentUser.avatarUrl) {
        setAvatarUri(currentUser.avatarUrl);
      }
    }
  }, [currentUser]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!fullName.trim()) {
      Alert.alert("Error", "Name is required");
      return;
    }
    
    setIsLoading(true);
    try {
      let avatarStorageId = undefined;

      // If the user selected a new image (it won't be a convex url)
      if (avatarUri && !avatarUri.startsWith("https://")) {
        const postUrl = await generateUploadUrl();
        const response = await fetch(avatarUri);
        const blob = await response.blob();
        
        const result = await fetch(postUrl, {
          method: "POST",
          headers: { "Content-Type": blob.type },
          body: blob,
        });
        const { storageId } = await result.json();
        avatarStorageId = storageId;
      }

      await ensureProfile({
        fullName,
        phone,
        suburb,
        state,
        ...(avatarStorageId ? { avatarStorageId } : {}),
      });

      Alert.alert("Success", "Profile updated successfully!");
      router.back();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  if (!currentUser) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Edit Profile" showBack={true} />
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          
          <View style={styles.avatarContainer}>
            <TouchableOpacity onPress={pickImage} style={styles.avatarButton}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <MaterialIcons name="person" size={48} color={colors.primary} />
                </View>
              )}
              <View style={styles.editIconContainer}>
                <MaterialIcons name="edit" size={16} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
            <Text variant="labelLarge" color="primary" style={{ marginTop: spacing.sm }} onPress={pickImage}>
              Change Photo
            </Text>
          </View>

          <View style={styles.form}>
            <Input
              label="Full Name"
              placeholder="e.g. John Doe"
              value={fullName}
              onChangeText={setFullName}
            />
            
            <Input
              label="Phone Number"
              placeholder="e.g. 08012345678"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
            
            <Input
              label="City / Suburb"
              placeholder="e.g. Lekki Phase 1"
              value={suburb}
              onChangeText={setSuburb}
            />
            
            <Input
              label="State"
              placeholder="e.g. Lagos"
              value={state}
              onChangeText={setState}
            />
          </View>

          <View style={styles.buttonContainer}>
            <Button
              label="Save Changes"
              onPress={handleSave}
              loading={isLoading}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContent: {
    padding: spacing.xl,
  },
  avatarContainer: {
    alignItems: "center",
    marginBottom: spacing.xxl,
  },
  avatarButton: {
    position: "relative",
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FF7043", // Squircle default
    justifyContent: "center",
    alignItems: "center",
  },
  editIconContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.surface,
  },
  form: {
    gap: spacing.lg,
  },
  buttonContainer: {
    marginTop: spacing.xxxl,
  },
});
