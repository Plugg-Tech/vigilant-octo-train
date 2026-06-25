import React from "react";
import { View, StyleSheet, TouchableOpacity, Dimensions } from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT } from "react-native-maps";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useLocation } from "../../lib/useLocation";
import { Text } from "../../components/ui/Text";
import { colors, spacing, borderRadius } from "../../lib/theme";

export default function MapScreen() {
  const router = useRouter();
  const { location, loading } = useLocation();
  const pros = useQuery(api.services.getNearestPros, {
    latitude: location?.latitude || 6.5244,
    longitude: location?.longitude || 3.3792,
  });

  const initialRegion = {
    latitude: location?.latitude || 6.5244,
    longitude: location?.longitude || 3.3792,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={initialRegion}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {pros?.map((pro: any) => (
          pro.details?.latitude && pro.details?.longitude && (
            <Marker
              key={pro._id}
              coordinate={{
                latitude: pro.details.latitude,
                longitude: pro.details.longitude,
              }}
              title={pro.fullName || "Pro"}
            />
          )
        ))}
      </MapView>

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
      </TouchableOpacity>

      <View style={styles.infoCard}>
        <Text variant="titleMedium">Nearby Pros</Text>
        <Text variant="bodyMedium" color="textSecondary" style={styles.statusText}>
          {loading ? "Locating you..." : `${pros?.length || 0} pros found in your area.`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: spacing.xl,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: borderRadius.full,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  infoCard: {
    position: "absolute",
    bottom: spacing.xl,
    left: spacing.xl,
    right: spacing.xl,
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  statusText: {
    marginTop: spacing.sm,
  },
});
