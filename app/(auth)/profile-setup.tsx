import React, { useState } from "react";
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Pressable, Image, Dimensions } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { LocationPicker, LocationResult } from "../../components/ui/LocationPicker";
import { colors, spacing, borderRadius } from "../../lib/theme";
import { MaterialIcons } from "@expo/vector-icons";

const { height } = Dimensions.get("window");
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ProfileSetupScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ role?: string; categories?: string }>();
  const ensureProfile = useMutation(api.users.ensureProfile);
  const generateUploadUrl = useMutation(api.storage.generateUploadUrl);
  const categoriesDb = useQuery(api.services.getCategories);
  
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [location, setLocation] = useState<LocationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const role = (params.role as "client" | "pro") || "client";
  const categories = params.categories ? JSON.parse(params.categories) : [];

  const avatarScale = useSharedValue(1);

  const handleAvatarPressIn = () => {
    avatarScale.value = withSpring(0.95, { damping: 12, stiffness: 90 });
  };
  const handleAvatarPressOut = () => {
    avatarScale.value = withSpring(1, { damping: 12, stiffness: 90 });
  };

  const avatarStyle = useAnimatedStyle(() => ({
    transform: [{ scale: avatarScale.value }],
  }));

  const handlePickAvatar = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleComplete = async () => {
    if (!fullName.trim()) {
      setError("Please enter your full name");
      return;
    }

    setIsLoading(true);
    try {
      let finalCategoryId = role === "pro" && categories.length > 0 ? categories[0] : undefined;
      // If it's a legacy string like "mechanic" instead of a Convex ID, find the real ID
      if (finalCategoryId && finalCategoryId.length < 20 && categoriesDb) {
        const found = categoriesDb.find(c => 
          c.title.toLowerCase() === finalCategoryId.toLowerCase() || 
          finalCategoryId.toLowerCase().includes(c.title.toLowerCase())
        );
        if (found) {
          finalCategoryId = found._id;
        } else {
          finalCategoryId = categoriesDb[0]?._id;
        }
      }

      await ensureProfile({
        fullName: fullName.trim(),
        phone: phone.trim() || undefined,
        role,
        categoryId: finalCategoryId,
        suburb: location?.suburb,
        state: location?.state,
        latitude: location?.latitude,
        longitude: location?.longitude,
      });
      router.replace(role === "pro" ? "/(pro)/dashboard" : "/(client)");
    } catch (err: any) {
      setError(err.message || "Failed to create profile");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" bounces={false}>
        {/* Top Green Section */}
        <View style={[styles.topSection, { height: height * 0.4 }]}>
          <Text variant="headlineMedium" color="onPrimary" style={styles.title}>
            Set up your profile
          </Text>
          <Text variant="bodyLarge" color="primaryContainer" style={styles.subtitle}>
            Add a photo so people know who you are.
          </Text>

          <AnimatedPressable 
            style={[styles.avatarContainer, avatarStyle]} 
            onPress={handlePickAvatar}
            onPressIn={handleAvatarPressIn}
            onPressOut={handleAvatarPressOut}
          >
            <View style={styles.avatar}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
              ) : (
                <MaterialIcons name="add-a-photo" size={36} color={colors.primary} />
              )}
            </View>
          </AnimatedPressable>
        </View>

        {/* Bottom Cream Card */}
        <View style={[styles.bottomCard, { minHeight: height * 0.6 }]}>
          <View style={styles.form}>
            <Input
              label="Full Name"
              placeholder="Your full name"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              autoComplete="name"
            />
            <Input
              label="Phone Number (optional)"
              placeholder="+234 XXX XXX XXXX"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel"
            />

            <Text variant="labelMedium" color="onSurface" style={styles.locationLabel}>Your Location</Text>
            <LocationPicker
              value={location?.display}
              onSelect={setLocation}
              placeholder="Set your suburb or area"
            />
            
            {error ? <Text color="error" style={styles.error}>{error}</Text> : null}
            
            <Button
              label="Complete Profile"
              onPress={handleComplete}
              loading={isLoading}
              style={styles.mainButton}
            />
          </View>

          <View style={styles.footer}>
            <Button
              label="Do This Later"
              variant="ghost"
              onPress={() => router.replace(role === "pro" ? "/(pro)/dashboard" : "/(client)")}
              style={styles.button}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  scrollContent: {
    flexGrow: 1,
  },
  topSection: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.xl,
  },
  title: {
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: spacing.xs,
  },
  subtitle: {
    textAlign: "center",
    marginBottom: spacing.xxl,
  },
  avatarContainer: {
    alignItems: "center",
    justifyContent: "center",
    // Position it so it slightly overlaps the cream card if desired, 
    // but standard centered is cleaner.
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.surfaceContainerLowest,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  bottomCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xxl,
    justifyContent: "space-between",
  },
  form: {
    width: "100%",
  },
  locationLabel: {
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
    fontWeight: "bold",
  },
  mainButton: {
    marginTop: spacing.xl,
  },
  button: {
    width: "100%",
  },
  error: {
    marginTop: spacing.md,
    textAlign: "center",
  },
  footer: {
    marginTop: spacing.md,
    width: "100%",
  },
});
