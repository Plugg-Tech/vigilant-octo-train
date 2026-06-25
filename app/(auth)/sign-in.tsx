import React, { useCallback, useState } from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
  Dimensions,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useAuthActions } from "@convex-dev/auth/react";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { PasswordInput } from "../../components/ui/PasswordInput";
import { PluggLogo } from "../../components/ui/PluggLogo";
import { GoogleSignInButton } from "../../components/ui/GoogleSignInButton";
import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";
import { MaterialIcons } from "@expo/vector-icons";
import { colors, spacing, borderRadius } from "../../lib/theme";

const { height } = Dimensions.get("window");

export default function SignInScreen() {
  const router = useRouter();
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [biometricsEnabled, setBiometricsEnabled] = React.useState(false);

  useFocusEffect(
    React.useCallback(() => {
      SecureStore.getItemAsync("biometric_login_enabled").then(val => {
        setBiometricsEnabled(val === "true");
      });
    }, [])
  );

  const handleBiometricSignIn = async () => {
    try {
      const auth = await LocalAuthentication.authenticateAsync({
        promptMessage: "Sign in to Plugg",
        fallbackLabel: "Use Password",
      });
      if (auth.success) {
        setIsLoading(true);
        const credsStr = await SecureStore.getItemAsync("biometric_credentials");
        if (credsStr) {
          const creds = JSON.parse(credsStr);
          await signIn("password", { email: creds.email, password: creds.password, flow: "signIn" });
          setTimeout(() => {
            router.replace("/(client)");
          }, 300);
        } else {
          setError("Biometric credentials not found. Please log in with password.");
        }
      }
    } catch (err: any) {
      if (err.message?.includes("InvalidAccountId") || err.message?.includes("Invalid password") || err.message?.includes("Invalid credentials")) {
        await SecureStore.deleteItemAsync("biometric_login_enabled");
        await SecureStore.deleteItemAsync("biometric_credentials");
        setBiometricsEnabled(false);
        setError("Your stored credentials are no longer valid. Please log in manually.");
      } else {
        setError(err.message || "Failed biometric sign in");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = useCallback(async () => {
    if (!email.trim()) {
      setError("Enter your email");
      return;
    }
    if (!password) {
      setError("Enter your password");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      await signIn("password", { email, password, flow: "signIn" });
      setTimeout(() => {
        router.replace("/(client)");
      }, 300);
    } catch (err: any) {
      setError(err.message || "Failed to sign in");
    } finally {
      setIsLoading(false);
    }
  }, [email, password, signIn, router]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        {/* Top Green Section */}
        <View style={[styles.topSection, { height: height * 0.35 }]}>
          <PluggLogo size="lg" color={colors.onPrimary} />
          <Text variant="headlineMedium" color="onPrimary" style={styles.title}>
            Welcome back
          </Text>
        </View>

        {/* Bottom Cream Card */}
        <View style={[styles.bottomCard, { minHeight: height * 0.65 }]}>
          <View style={styles.form}>
            <Input
              label="Email"
              placeholder="name@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
            <PasswordInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              autoComplete="current-password"
            />
            
            {error ? <Text color="error" style={styles.error}>{error}</Text> : null}
            
            <Pressable onPress={() => router.push("/(auth)/forgot-password")} style={styles.forgotPassword}>
              <Text variant="bodyMedium" color="primary" style={{ fontWeight: "bold" }}>Forgot Password?</Text>
            </Pressable>

            <Button
              label="Log In"
              onPress={handleSignIn}
              loading={isLoading}
              style={styles.mainButton}
            />

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text variant="bodySmall" color="outline">or</Text>
              <View style={styles.dividerLine} />
            </View>

            <GoogleSignInButton onPress={() => signIn("google")} />

            {biometricsEnabled && (
              <Button
                label="Sign In with FaceID / Fingerprint"
                variant="secondary"
                onPress={handleBiometricSignIn}
                loading={isLoading}
                style={{ marginTop: spacing.md }}
              />
            )}
          </View>

          <View style={styles.footer}>
            <Text variant="bodyMedium" color="onSurfaceVariant">
              Don't have an account?{" "}
            </Text>
            <Pressable onPress={() => router.navigate("/(auth)/sign-up")}>
              <Text variant="bodyMedium" color="primary" style={{ fontWeight: "bold" }}>
                Sign Up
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
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: spacing.xl,
    paddingVertical: spacing.xs,
  },
  mainButton: {
    marginBottom: spacing.md,
  },
  error: {
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: spacing.xl,
    gap: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.outlineVariant,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.xxxl,
  },
});
