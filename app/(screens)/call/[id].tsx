import React, { useState, useEffect } from "react";
import { View, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown, useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming, Easing, withSpring } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import { Text } from "../../../components/ui/Text";
import { colors, spacing } from "../../../lib/theme";

const { width, height } = Dimensions.get("window");

export default function CallScreen() {
  const { id, name, avatar } = useLocalSearchParams();
  const router = useRouter();

  const [callState, setCallState] = useState<"ringing" | "connected">("ringing");
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  // Ringing Animation
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.5);

  useEffect(() => {
    if (callState === "ringing") {
      ringScale.value = withRepeat(withSequence(withTiming(1.5, { duration: 1500, easing: Easing.out(Easing.ease) }), withTiming(1, { duration: 0 })), -1);
      ringOpacity.value = withRepeat(withSequence(withTiming(0, { duration: 1500, easing: Easing.out(Easing.ease) }), withTiming(0.5, { duration: 0 })), -1);

      // Auto-connect after 3 seconds for demo purposes
      const timer = setTimeout(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setCallState("connected");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [callState]);

  useEffect(() => {
    let interval: any;
    if (callState === "connected") {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callState]);

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleEndCall = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.back();
  };

  const animatedRingStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const displayName = name || "Pro";
  const displayAvatar = avatar || "https://ui-avatars.com/api/?name=" + displayName + "&background=random";

  return (
    <View style={styles.container}>
      {/* Background Image Blurred */}
      <Image source={{ uri: displayAvatar as string }} style={styles.bgImage} contentFit="cover" blurRadius={50} />
      <View style={styles.overlay} />

      <SafeAreaView style={styles.safeArea}>
        {/* Header / Info */}
        <Animated.View entering={FadeInDown.springify()} style={styles.header}>
          <Text variant="titleMedium" style={{ color: "rgba(255,255,255,0.7)", marginBottom: spacing.xs }}>
            {callState === "ringing" ? "Calling..." : formatDuration(callDuration)}
          </Text>
          <Text variant="displaySmall" style={{ color: "#FFFFFF", fontWeight: "bold" }}>
            {displayName}
          </Text>
        </Animated.View>

        {/* Avatar Area */}
        <View style={styles.avatarContainer}>
          {callState === "ringing" && (
            <Animated.View style={[styles.ripple, animatedRingStyle]} />
          )}
          <Animated.View entering={FadeIn.delay(200)} style={styles.avatarWrapper}>
            <Image source={{ uri: displayAvatar as string }} style={styles.avatar} contentFit="cover" />
          </Animated.View>
        </View>

        {/* Controls */}
        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.controlsContainer}>
          {Platform.OS === "ios" ? (
            <BlurView intensity={40} tint="dark" style={styles.controlsCard}>
              <ControlButtons 
                isMuted={isMuted} setIsMuted={setIsMuted}
                isSpeaker={isSpeaker} setIsSpeaker={setIsSpeaker}
              />
            </BlurView>
          ) : (
            <View style={[styles.controlsCard, { backgroundColor: "rgba(0,0,0,0.5)" }]}>
              <ControlButtons 
                isMuted={isMuted} setIsMuted={setIsMuted}
                isSpeaker={isSpeaker} setIsSpeaker={setIsSpeaker}
              />
            </View>
          )}

          {/* End Call Button */}
          <TouchableOpacity style={styles.endCallBtn} onPress={handleEndCall} activeOpacity={0.8}>
            <MaterialIcons name="call-end" size={32} color="#FFFFFF" />
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

function ControlButtons({ isMuted, setIsMuted, isSpeaker, setIsSpeaker }: any) {
  return (
    <View style={styles.buttonsRow}>
      <TouchableOpacity 
        style={[styles.controlBtn, isMuted && styles.controlBtnActive]}
        onPress={() => {
          Haptics.selectionAsync();
          setIsMuted(!isMuted);
        }}
      >
        <MaterialIcons name={isMuted ? "mic-off" : "mic"} size={28} color={isMuted ? "#000" : "#FFF"} />
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.controlBtn, isSpeaker && styles.controlBtnActive]}
        onPress={() => {
          Haptics.selectionAsync();
          setIsSpeaker(!isSpeaker);
        }}
      >
        <MaterialIcons name={isSpeaker ? "volume-up" : "volume-down"} size={28} color={isSpeaker ? "#000" : "#FFF"} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.6,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  safeArea: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: Platform.OS === "android" ? 50 : 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: "center",
    marginTop: spacing.xxxl,
  },
  avatarContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  avatarWrapper: {
    width: 140,
    height: 140,
    borderRadius: 70,
    overflow: "hidden",
    borderWidth: 4,
    borderColor: "rgba(255,255,255,0.2)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
    backgroundColor: colors.surfaceContainer,
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  ripple: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  controlsContainer: {
    alignItems: "center",
    width: "100%",
    paddingHorizontal: spacing.xxl,
  },
  controlsCard: {
    flexDirection: "row",
    padding: spacing.xl,
    borderRadius: 32,
    width: "100%",
    justifyContent: "center",
    marginBottom: spacing.xxl,
    overflow: "hidden",
  },
  buttonsRow: {
    flexDirection: "row",
    gap: spacing.xxxl,
  },
  controlBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  controlBtnActive: {
    backgroundColor: "#FFFFFF",
  },
  endCallBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.error,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.error,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  }
});
