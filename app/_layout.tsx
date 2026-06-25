import { useEffect, useRef, useState } from "react";
import { View, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_700Bold,
} from "@expo-google-fonts/outfit";
import { ConvexReactClient, useConvexAuth, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import * as SecureStore from "expo-secure-store";
import "react-native-get-random-values";
import "react-native-url-polyfill/auto";
import Animated, { FadeOut, Easing } from "react-native-reanimated";
import CustomSplashScreen from "../components/SplashScreen";
import { usePushNotifications } from "../lib/usePushNotifications";
import { Platform } from "react-native";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
  unsavedChangesWarning: false,
});

const secureStorage = {
  getItem: SecureStore.getItemAsync,
  setItem: SecureStore.setItemAsync,
  removeItem: SecureStore.deleteItemAsync,
};

function RootLayoutNav() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const segments = useSegments();
  const wasAuthenticated = useRef(false);

  const { expoPushToken } = usePushNotifications();
  const registerToken = useMutation(api.notifications.registerFcmToken);

  useEffect(() => {
    if (isLoading) return;

    if (isAuthenticated) {
      wasAuthenticated.current = true;
    }

    if (!isAuthenticated && wasAuthenticated.current) {
      wasAuthenticated.current = false;
      router.replace("/(auth)/welcome");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (isAuthenticated && expoPushToken) {
      registerToken({ token: expoPushToken, deviceInfo: Platform.OS }).catch(console.error);
    }
  }, [isAuthenticated, expoPushToken, registerToken]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(client)" options={{ headerShown: false }} />
      <Stack.Screen name="(screens)" options={{ headerShown: false }} />
      <Stack.Screen name="(pro)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_700Bold,
  });

  const [isSplashAnimationComplete, setAnimationComplete] = useState(false);

  useEffect(() => {
    if (fontsLoaded || fontsError) {
      // Hide the native splash screen as soon as fonts are loaded
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontsError]);

  if (!fontsLoaded && !fontsError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ConvexAuthProvider client={convex} storage={secureStorage}>
        <BottomSheetModalProvider>
          <RootLayoutNav />
        </BottomSheetModalProvider>
      </ConvexAuthProvider>

      {/* Render Custom Splash Screen overlay until animation finishes */}
      {!isSplashAnimationComplete && (
        <Animated.View
          exiting={FadeOut.duration(400).easing(Easing.out(Easing.ease))}
          style={StyleSheet.absoluteFill}
        >
          <CustomSplashScreen onFinish={() => setAnimationComplete(true)} />
        </Animated.View>
      )}
    </GestureHandlerRootView>
  );
}
