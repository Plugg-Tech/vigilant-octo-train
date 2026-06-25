import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
      <Stack.Screen name="welcome" options={{ animation: "fade" }} />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="role-select" />
      <Stack.Screen name="onboarding-client" />
      <Stack.Screen name="onboarding-pro" />
      <Stack.Screen name="profile-setup" />
    </Stack>
  );
}
