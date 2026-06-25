import { Stack } from "expo-router";

export default function ScreensLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
      <Stack.Screen name="search" options={{ animation: "fade" }} />
      <Stack.Screen name="categories" />
      <Stack.Screen name="category/[id]" />
      <Stack.Screen name="pro/[id]" />
      <Stack.Screen name="book/[id]" />
      <Stack.Screen name="chat/[id]" />
      <Stack.Screen name="map" />
      <Stack.Screen name="verify" />
      <Stack.Screen name="review/[orderId]" />
      <Stack.Screen name="booking-confirmation" />
      <Stack.Screen name="order/[id]" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="location" />
    </Stack>
  );
}
