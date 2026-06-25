import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
  Dimensions,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { PasswordInput } from "../../components/ui/PasswordInput";
import { PluggLogo } from "../../components/ui/PluggLogo";
import { GoogleSignInButton } from "../../components/ui/GoogleSignInButton";
import { colors, spacing, borderRadius } from "../../lib/theme";
import { validatePassword } from "../../lib/validation";

const { height } = Dimensions.get("window");

export default function SignUpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ role?: string; categories?: string }>();
  const { signIn } = useAuthActions();
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const currentUser = useQuery(api.users.getCurrentUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigated = useRef(false);

  useEffect(() => {
    if (isAuthenticated && !authLoading && currentUser !== undefined) {
      if (currentUser === null) {
        if (params.role) {
          router.replace(`/(auth)/profile-setup?role=${params.role}&categories=${params.categories || "[]"}`);
        } else {
          router.replace("/(auth)/role-select");
        }
      } else if (currentUser.role === "pro") {
        router.replace("/(pro)/dashboard");
      } else {
        router.replace("/(client)");
      }
    }
  }, [isAuthenticated, authLoading, currentUser, params.role, params.categories, router]);

  const handleSignUp = useCallback(async () => {
    setError("");
    if (!email.trim()) {
      setError("Enter your email");
      return;
    }
    const pwError = validatePassword(password);
    if (pwError) {
      setError(`Password: ${pwError}`);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setIsLoading(true);
    try {
      await signIn("password", { email, password, flow: "signUp" });
      // Navigation will be handled by the useEffect above
    } catch (err: any) {
      setError(err.message || "Failed to sign up");
    } finally {
      setIsLoading(false);
    }
  }, [email, password, confirmPassword, signIn, router, isAuthenticated, authLoading]);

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
            Create your account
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
              placeholder="At least 8 chars"
              value={password}
              onChangeText={setPassword}
              autoComplete="new-password"
            />
            <PasswordInput
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              autoComplete="new-password"
            />

            <View style={styles.requirements}>
              <Text variant="bodySmall" color="onSurfaceVariant">
                Must have: 8+ chars, uppercase, lowercase, and a symbol.
              </Text>
            </View>

            {error ? <Text color="error" style={styles.error}>{error}</Text> : null}

            <Button
              label="Create Account"
              onPress={handleSignUp}
              loading={isLoading}
              style={styles.mainButton}
            />

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text variant="bodySmall" color="outline">or</Text>
              <View style={styles.dividerLine} />
            </View>

            <GoogleSignInButton label="Sign up with Google" onPress={() => signIn("google")} />
          </View>

          <View style={styles.footer}>
            <Text variant="bodyMedium" color="onSurfaceVariant">
              Already have an account?{" "}
            </Text>
            <Pressable onPress={() => router.navigate("/(auth)/sign-in")}>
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
  requirements: {
    marginBottom: spacing.lg,
  },
  mainButton: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  error: {
    marginBottom: spacing.sm,
    textAlign: "center",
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
