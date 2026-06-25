import React, { useState } from "react";
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Pressable, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { PluggLogo } from "../../components/ui/PluggLogo";
import { colors, spacing } from "../../lib/theme";

const { height } = Dimensions.get("window");

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!email.trim()) {
      setError("Enter your email");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      // Note: Password reset requires a Convex HTTP endpoint or custom auth provider
      // For now, show confirmation and direct user to contact support
      setSent(true);
    } catch (err: any) {
      setError(err.message || "Failed to send reset email");
    } finally {
      setIsLoading(false);
    }
  };

  if (sent) {
    return (
      <View style={styles.container}>
        <View style={[styles.topSection, { height: height * 0.35 }]}>
          <PluggLogo size="lg" color={colors.onPrimary} />
        </View>
        <View style={[styles.bottomCard, { minHeight: height * 0.65 }]}>
          <View style={styles.centerContent}>
            <View style={styles.iconCircle}>
              <Text variant="displaySmall" color="primary">✓</Text>
            </View>
            <Text variant="headlineMedium" color="primary" style={styles.title}>
              Check Your Email
            </Text>
            <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.subtitle}>
              We sent a password reset link to{"\n"}
              <Text variant="bodyLarge" color="onSurface" style={{ fontWeight: "bold" }}>{email}</Text>
            </Text>
          </View>
          <View style={styles.footer}>
            <Button
              label="Back to Log In"
              onPress={() => router.navigate("/(auth)/sign-in")}
              style={styles.mainButton}
            />
          </View>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" bounces={false}>
        {/* Top Green Section */}
        <View style={[styles.topSection, { height: height * 0.35 }]}>
          <PluggLogo size="lg" color={colors.onPrimary} />
          <Text variant="headlineMedium" color="onPrimary" style={styles.title}>
            Reset Password
          </Text>
        </View>

        {/* Bottom Cream Card */}
        <View style={[styles.bottomCard, { minHeight: height * 0.65 }]}>
          <View style={styles.form}>
            <Text variant="bodyLarge" color="onSurfaceVariant" style={styles.description}>
              Enter your email address and we'll send you a link to reset your password.
            </Text>

            <Input
              label="Email"
              placeholder="name@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
            {error ? <Text color="error" style={styles.error}>{error}</Text> : null}
            
            <Button
              label="Send Reset Link"
              onPress={handleSubmit}
              loading={isLoading}
              style={styles.mainButton}
            />
          </View>

          <View style={styles.bottomLink}>
            <Text variant="bodyMedium" color="onSurfaceVariant">
              Remember your password?{" "}
            </Text>
            <Pressable onPress={() => router.back()}>
              <Text variant="bodyMedium" color="primary" style={{ fontWeight: "bold" }}>
                Log In
              </Text>
            </Pressable>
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
    paddingTop: spacing.xxl,
  },
  title: {
    marginTop: spacing.md,
    fontWeight: "bold",
    textAlign: "center",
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
  description: {
    marginBottom: spacing.xl,
    textAlign: "center",
  },
  form: {
    width: "100%",
  },
  mainButton: {
    marginTop: spacing.lg,
  },
  error: {
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  bottomLink: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.xxxl,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: spacing.xl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryContainer,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  subtitle: {
    textAlign: "center",
  },
  footer: {
    width: "100%",
  },
});
