import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
  Platform,
  Keyboard,
  Pressable,
  Switch,
} from "react-native";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useRouter, useLocalSearchParams } from "expo-router";
import MapView, { Marker, Circle, PROVIDER_DEFAULT } from "react-native-maps";
import * as Location from "expo-location";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Text } from "../../components/ui/Text";
import { Button } from "../../components/ui/Button";
import { colors, spacing, borderRadius } from "../../lib/theme";
import { onLocationConfirmed, type LocationResult } from "../../components/ui/LocationPicker";

const ZONE_RADIUS = 8000;
const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_API_KEY;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

async function searchAddresses(query: string): Promise<{
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}[]> {
  if (!query.trim() || !MAPBOX_TOKEN) return [];
  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&country=ng&autocomplete=true&limit=8`;
    const res = await fetch(url);
    const data = await res.json();
    if (!data.features) return [];
    return data.features.map((item: any) => ({
      id: item.id,
      name: item.text,
      address: item.place_name,
      longitude: item.center[0],
      latitude: item.center[1],
    }));
  } catch {
    return [];
  }
}

async function reverseGeocodeAddress(lat: number, lng: number): Promise<string> {
  if (!MAPBOX_TOKEN) return "";
  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.features && data.features.length > 0) {
      return data.features[0].place_name;
    }
    return "";
  } catch {
    return "";
  }
}

function BouncyIconButton({ icon, onPress, disabled, style, iconColor = colors.primary, isLoading = false }: any) {
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    if (!disabled) scale.value = withSpring(0.92, { damping: 12, stiffness: 90 });
  };
  const handlePressOut = () => {
    if (!disabled) scale.value = withSpring(1, { damping: 12, stiffness: 90 });
  };
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      style={[style, animatedStyle, disabled && { opacity: 0.7 }]}
      onPress={(e) => {
        if (!disabled) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress(e);
        }
      }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={iconColor} />
      ) : (
        <MaterialIcons name={icon} size={24} color={iconColor} />
      )}
    </AnimatedPressable>
  );
}

export default function LocationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    latitude?: string;
    longitude?: string;
    suburb?: string;
    state?: string;
  }>();

  const mapRef = useRef<MapView>(null);
  const { isAuthenticated } = useConvexAuth();
  const savedAddresses = useQuery(api.addresses.getAddresses) || [];
  const createAddress = useMutation(api.addresses.createAddress);
  
  const [region, setRegion] = useState({
    latitude: params.latitude ? parseFloat(params.latitude) : 6.5244,
    longitude: params.longitude ? parseFloat(params.longitude) : 3.3792,
    latitudeDelta: 0.015,
    longitudeDelta: 0.015,
  });
  const [pinPosition, setPinPosition] = useState({
    latitude: region.latitude,
    longitude: region.longitude,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [gettingLocation, setGettingLocation] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [saveLocation, setSaveLocation] = useState(false);
  const [addressLabel, setAddressLabel] = useState("");
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          setGettingLocation(true);
          const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          const newCoords = {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          };
          setRegion((prev) => ({
            ...prev,
            ...newCoords,
          }));
          setPinPosition(newCoords);
          mapRef.current?.animateToRegion(
            { ...region, ...newCoords, latitudeDelta: 0.015, longitudeDelta: 0.015 },
            300
          );
          const addr = await reverseGeocodeAddress(newCoords.latitude, newCoords.longitude);
          setSelectedAddress(addr);
          setGettingLocation(false);
          return;
        }
      } catch {}

      const addr = await reverseGeocodeAddress(pinPosition.latitude, pinPosition.longitude);
      setSelectedAddress(addr);
    })();
  }, []);

  const handleMapPress = (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setPinPosition({ latitude, longitude });
    reverseGeocodeAddress(latitude, longitude).then(setSelectedAddress);
  };

  const handleUseCurrentLocation = async () => {
    setGettingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("Location permission denied. Please enable it in Settings.");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const newCoords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      const newRegion = {
        ...newCoords,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      };
      setRegion(newRegion);
      setPinPosition(newCoords);
      mapRef.current?.animateToRegion(newRegion, 500);
      const addr = await reverseGeocodeAddress(newCoords.latitude, newCoords.longitude);
      setSelectedAddress(addr);
    } catch {
      alert("Failed to get location. Try searching instead.");
    } finally {
      setGettingLocation(false);
    }
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (!text.trim()) {
      setSearchResults([]);
      return;
    }
    searchTimeout.current = setTimeout(async () => {
      const results = await searchAddresses(text);
      setSearchResults(results);
    }, 400);
  };

  const handleSelectSearchResult = (item: any) => {
    const newRegion = {
      latitude: item.latitude,
      longitude: item.longitude,
      latitudeDelta: 0.015,
      longitudeDelta: 0.015,
    };
    setRegion(newRegion);
    setPinPosition({ latitude: item.latitude, longitude: item.longitude });
    setSearchQuery(item.name);
    setSelectedAddress(item.address);
    setSearchResults([]);
    setSearchFocused(false);
    Keyboard.dismiss();
    mapRef.current?.animateToRegion(newRegion, 500);
  };

  const handleConfirm = () => {
    const parts = selectedAddress.split(",");
    const suburb = parts[0]?.trim() || searchQuery.split(",")[0]?.trim() || "Unknown";
    const state = parts[parts.length - 2]?.trim() || parts[1]?.trim() || "";

    const location: LocationResult = {
      suburb,
      state,
      latitude: pinPosition.latitude,
      longitude: pinPosition.longitude,
      display: `${suburb}, ${state}`,
      address: selectedAddress,
    };

    if (saveLocation && addressLabel.trim()) {
      createAddress({
        label: addressLabel.trim(),
        streetAddress: selectedAddress,
        latitude: pinPosition.latitude,
        longitude: pinPosition.longitude,
        isDefault: false,
      }).catch(console.error);
    }

    onLocationConfirmed(location);
    router.back();
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={region}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={false}
        toolbarEnabled={false}
        onPress={handleMapPress}
      >
        <Marker
          coordinate={pinPosition}
          draggable
          onDragStart={() => setIsDragging(true)}
          onDragEnd={(e) => {
            setIsDragging(false);
            const { latitude, longitude } = e.nativeEvent.coordinate;
            setPinPosition({ latitude, longitude });
            reverseGeocodeAddress(latitude, longitude).then(setSelectedAddress);
          }}
        >
          <View style={styles.markerContainer}>
            <View style={styles.markerPin} />
            <View style={styles.markerShadow} />
          </View>
        </Marker>
        <Circle
          center={pinPosition}
          radius={ZONE_RADIUS}
          fillColor="rgba(10, 66, 45, 0.08)" // Chowdeck green
          strokeColor={colors.primary}
          strokeWidth={2}
        />
      </MapView>

      <View style={styles.topContainer}>
        <BouncyIconButton 
          icon="arrow-back" 
          onPress={() => router.back()} 
          style={styles.backButton}
          iconColor={colors.onSurface}
        />
        
        <View style={styles.searchOverlay}>
          <View style={[styles.searchBar, searchFocused && styles.searchBarFocused]}>
            <MaterialIcons name="search" size={24} color={searchFocused ? colors.primary : colors.outline} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search address or area..."
              placeholderTextColor={colors.outline}
              value={searchQuery}
              onChangeText={handleSearch}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => { setSearchQuery(""); setSearchResults([]); }}>
                <MaterialIcons name="cancel" size={20} color={colors.outline} />
              </TouchableOpacity>
            )}
          </View>

          {searchFocused && (searchQuery.length > 0 ? searchResults.length > 0 : savedAddresses.length > 0) && (
            <View style={styles.resultsDropdown}>
              <FlatList
                data={searchQuery.length > 0 ? searchResults : savedAddresses}
                keyExtractor={(item) => item.id || item._id}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    style={styles.resultItem} 
                    onPress={() => {
                      if (searchQuery.length > 0) {
                        handleSelectSearchResult(item);
                      } else {
                        // It's a saved address
                        handleSelectSearchResult({
                          latitude: item.latitude,
                          longitude: item.longitude,
                          name: item.label,
                          address: item.streetAddress
                        });
                      }
                    }}
                  >
                    <MaterialIcons 
                      name={searchQuery.length > 0 ? "location-on" : (item.label.toLowerCase().includes("home") ? "home" : item.label.toLowerCase().includes("work") ? "work" : "star")} 
                      size={20} 
                      color={colors.primary} 
                    />
                    <View style={styles.resultText}>
                      <Text variant="bodyLarge" color="onSurface" numberOfLines={1}>
                        {searchQuery.length > 0 ? item.name : item.label}
                      </Text>
                      <Text variant="bodySmall" color="textSecondary" numberOfLines={1}>
                        {searchQuery.length > 0 ? item.address : item.streetAddress}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}
        </View>
      </View>

      <BouncyIconButton
        icon="my-location"
        onPress={handleUseCurrentLocation}
        disabled={gettingLocation}
        isLoading={gettingLocation}
        style={styles.gpsButton}
      />

      <View style={styles.bottomPanel}>
        <View style={styles.addressDisplay}>
          <View style={styles.iconCircle}>
            <MaterialIcons name="location-on" size={24} color={colors.primary} />
          </View>
          <View style={styles.addressTextContainer}>
            <Text variant="labelLarge" color="primary" style={{ marginBottom: 2 }}>Location Detected</Text>
            <Text variant="bodyLarge" color="onSurface" numberOfLines={2} style={styles.addressText}>
              {gettingLocation ? "Finding your location..." : selectedAddress || "Drag the map or search"}
            </Text>
          </View>
        </View>

        {isAuthenticated && (
          <View style={styles.saveContainer}>
            <View style={styles.saveHeader}>
              <Text variant="bodyMedium" style={{ fontWeight: "bold" }}>Save this address?</Text>
              <Switch
                value={saveLocation}
                onValueChange={setSaveLocation}
                trackColor={{ false: colors.outlineVariant, true: colors.primaryContainer }}
                thumbColor={saveLocation ? colors.primary : "#f4f3f4"}
              />
            </View>
            {saveLocation && (
              <TextInput
                style={styles.labelInput}
                placeholder="e.g. Home, Office, Mum's House"
                placeholderTextColor={colors.outline}
                value={addressLabel}
                onChangeText={setAddressLabel}
                maxLength={50}
              />
            )}
          </View>
        )}
        
        <Button 
          label="Confirm Location" 
          onPress={handleConfirm} 
          style={styles.confirmButton} 
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  map: { flex: 1 },
  topContainer: {
    position: "absolute",
    top: Platform.OS === "ios" ? 60 : 48,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    zIndex: 10,
  },
  backButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  searchOverlay: {
    flex: 1,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: borderRadius.md, // Match Input.tsx
    borderWidth: 0,
    paddingHorizontal: spacing.md,
    height: 56, // Match chunky Input
    gap: spacing.sm,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  searchBarFocused: {
    borderColor: colors.primary,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    color: colors.onSurface,
    fontFamily: "Outfit_400Regular",
    fontSize: 16,
  },
  resultsDropdown: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    marginTop: spacing.sm,
    maxHeight: 280,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
    overflow: "hidden",
  },
  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  resultText: { flex: 1 },
  gpsButton: {
    position: "absolute",
    right: spacing.xl,
    bottom: 240, // Above the large bottom panel
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  bottomPanel: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: Platform.OS === "ios" ? 40 : spacing.xxl,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 24,
  },
  addressDisplay: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryContainer,
    justifyContent: "center",
    alignItems: "center",
  },
  addressTextContainer: {
    flex: 1,
  },
  addressText: { 
    fontWeight: "bold",
  },
  saveContainer: {
    marginBottom: spacing.xl,
    backgroundColor: "#F9FAFB",
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  saveHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  labelInput: {
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    fontFamily: "Outfit_400Regular",
  },
  confirmButton: { 
    width: "100%",
  },
  markerContainer: {
    alignItems: "center",
  },
  markerPin: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: colors.surface,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  markerShadow: {
    width: 16,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(0,0,0,0.15)",
    marginTop: 4,
  },
});
