import { useEffect } from "react";
import { Tabs } from "expo-router";
import { useMutation } from "convex/react";
import { useConvexAuth } from "convex/react";
import { StyleSheet, Platform } from "react-native";
import { api } from "../../convex/_generated/api";
import { Icons } from "../../components/Icons";
import { AnimatedTabIcon } from "../../components/ui/AnimatedTabIcon";
import { colors, spacing } from "../../lib/theme";

export default function ProLayout() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const ensureProfile = useMutation(api.users.ensureProfile);

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      ensureProfile({ email: "" });
    }
  }, [isAuthenticated, isLoading, ensureProfile]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary, // Deep green
        tabBarInactiveTintColor: colors.outline,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ focused, color, size }) => (
            <AnimatedTabIcon focused={focused}>
              {focused ? <Icons.HomeFilled size={24} color={color} /> : <Icons.Home size={24} color={color} />}
            </AnimatedTabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: "Messages",
          tabBarIcon: ({ focused, color, size }) => (
            <AnimatedTabIcon focused={focused}>
              {focused ? <Icons.ChatFilled size={24} color={color} /> : <Icons.Chat size={24} color={color} />}
            </AnimatedTabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="requests"
        options={{
          title: "Requests",
          tabBarIcon: ({ focused, color, size }) => (
            <AnimatedTabIcon focused={focused}>
              {focused ? <Icons.OrdersFilled size={24} color={color} /> : <Icons.Orders size={24} color={color} />}
            </AnimatedTabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: "Schedule",
          tabBarIcon: ({ focused, color, size }) => (
            <AnimatedTabIcon focused={focused}>
              {focused ? <Icons.NotificationFilled size={24} color={color} /> : <Icons.Notification size={24} color={color} />}
            </AnimatedTabIcon>
          ),
        }}
      />

      <Tabs.Screen
        name="wallet"
        options={{
          title: "Wallet",
          tabBarIcon: ({ focused, color, size }) => (
            <AnimatedTabIcon focused={focused}>
              {/* Wallet uses Orders icon for now until a real Wallet icon is created */}
              {focused ? <Icons.OrdersFilled size={24} color={color} /> : <Icons.Orders size={24} color={color} />}
            </AnimatedTabIcon>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
    elevation: 16,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    height: Platform.OS === "ios" ? 88 : 72,
    paddingTop: spacing.sm,
    paddingBottom: Platform.OS === "ios" ? spacing.xl : spacing.sm,
  },
  tabBarLabel: {
    fontFamily: "Outfit_700Bold",
    fontSize: 11,
    marginTop: spacing.xs,
  },
  tabBarItem: {
    gap: spacing.xxs,
  },
});
