import { useEffect } from "react";
import { Redirect } from "expo-router";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { View, ActivityIndicator } from "react-native";
import { colors } from "../lib/theme";

export default function Index() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const currentUser = useQuery(api.users.getCurrentUser);

  if (isLoading || (isAuthenticated && currentUser === undefined)) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.surface }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isAuthenticated) {
    if (currentUser === null) {
      return <Redirect href="/(auth)/role-select" />;
    } else if (currentUser?.role === "pro") {
      return <Redirect href="/(pro)/dashboard" />;
    } else {
      return <Redirect href="/(client)" />;
    }
  }

  return <Redirect href="/(auth)/welcome" />;
}
