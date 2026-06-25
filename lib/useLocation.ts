import { useState, useEffect } from "react";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
}

const LOCATION_KEY = "user_location";
const LOCATION_AGE_MS = 5 * 60 * 1000; // 5 minutes

let cachedLocation: LocationData | null = null;
let cachedAt: number = 0;

export function useLocation() {
  const [location, setLocation] = useState<LocationData | null>(cachedLocation);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(!cachedLocation);

  useEffect(() => {
    (async () => {
      try {
        // Try cached first
        if (cachedLocation && Date.now() - cachedAt < LOCATION_AGE_MS) {
          setLocation(cachedLocation);
          setLoading(false);
          return;
        }

        // Try AsyncStorage
        try {
          const stored = await AsyncStorage.getItem(LOCATION_KEY);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Date.now() - parsed.timestamp < LOCATION_AGE_MS) {
              cachedLocation = parsed.location;
              cachedAt = parsed.timestamp;
              setLocation(parsed.location);
              setLoading(false);
              return;
            }
          }
        } catch {}

        // Request fresh location with high accuracy
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setErrorMsg("Permission to access location was denied");
          setLoading(false);
          return;
        }

        let loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const lat = loc.coords.latitude;
        const lon = loc.coords.longitude;

        // Reverse geocoding
        let addressStr = "Unknown Location";
        try {
          // Use Nominatim (OpenStreetMap) for free reverse geocoding
          const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`;
          const res = await fetch(url, {
            headers: { "User-Agent": "PluggMobile/1.0 (pluggmobile@app.com)" },
          });
          const data = await res.json();
          if (data.display_name) {
            addressStr = data.display_name;
          }
        } catch {
          // Fallback to expo-location reverse geocoding
          try {
            let geocode = await Location.reverseGeocodeAsync({
              latitude: lat,
              longitude: lon,
            });
            if (geocode && geocode.length > 0) {
              const addr = geocode[0];
              addressStr = `${addr.city || addr.subregion || addr.name || ""}, ${addr.region || ""}`.replace(/^,\s*/, "");
              if (!addressStr || addressStr === ", ") addressStr = "Unknown Location";
            }
          } catch {}
        }

        const locationData: LocationData = {
          latitude: lat,
          longitude: lon,
          address: addressStr,
        };

        cachedLocation = locationData;
        cachedAt = Date.now();
        setLocation(locationData);

        // Persist to AsyncStorage
        await AsyncStorage.setItem(LOCATION_KEY, JSON.stringify({
          location: locationData,
          timestamp: Date.now(),
        }));
      } catch (e: any) {
        setErrorMsg(e.message || "Failed to get location");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const refresh = async () => {
    setLoading(true);
    cachedLocation = null;
    cachedAt = 0;
    try {
      await AsyncStorage.removeItem(LOCATION_KEY);
    } catch {}
    setLocation(null);
    setLoading(false);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }
      let loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const lat = loc.coords.latitude;
      const lon = loc.coords.longitude;
      let addressStr = "Unknown Location";
      try {
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`;
        const res = await fetch(url, {
          headers: { "User-Agent": "PluggMobile/1.0 (pluggmobile@app.com)" },
        });
        const data = await res.json();
        if (data.display_name) {
          addressStr = data.display_name;
        }
      } catch {
        try {
          let geocode = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
          if (geocode && geocode.length > 0) {
            const addr = geocode[0];
            addressStr = `${addr.city || addr.subregion || addr.name || ""}, ${addr.region || ""}`.replace(/^,\s*/, "");
            if (!addressStr || addressStr === ", ") addressStr = "Unknown Location";
          }
        } catch {}
      }
      const locationData: LocationData = { latitude: lat, longitude: lon, address: addressStr };
      cachedLocation = locationData;
      cachedAt = Date.now();
      setLocation(locationData);
      await AsyncStorage.setItem(LOCATION_KEY, JSON.stringify({ location: locationData, timestamp: Date.now() }));
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to get location");
    }
  };

  const saveLocation = async (locData: LocationData) => {
    cachedLocation = locData;
    cachedAt = Date.now();
    setLocation(locData);
    await AsyncStorage.setItem(LOCATION_KEY, JSON.stringify({
      location: locData,
      timestamp: Date.now(),
    }));
  };

  return { location, errorMsg, loading, refresh, saveLocation };
}
