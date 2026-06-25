export const colors = {
  // ── Primary (Chowdeck Forest Green) ──
  primary: "#0C513F",
  onPrimary: "#FFFFFF",
  primaryContainer: "#E6F0ED",
  onPrimaryContainer: "#042018",

  // ── Actions (Crisp White Accent) ──
  actionPrimary: "#FFFFFF",
  onActionPrimary: "#0C513F",

  // ── Secondary ──
  secondary: "#E6F0ED",
  onSecondary: "#0C513F",
  secondaryContainer: "#F4F7F6",
  onSecondaryContainer: "#0C513F",

  // ── Tertiary (Accent) ──
  tertiary: "#FF7A00", // A nice orange accent often used in food apps
  onTertiary: "#FFFFFF",
  tertiaryContainer: "#FFE5CC",
  onTertiaryContainer: "#4D2500",

  // ── Surface (Pristine White) ──
  surface: "#FFFFFF",
  onSurface: "#121814",
  surfaceVariant: "#DEE5D9",
  onSurfaceVariant: "#424940",
  surfaceContainerLowest: "#FFFFFF",
  surfaceContainerLow: "#F4F3ED",
  surfaceContainer: "#ECEBE4",
  surfaceContainerHigh: "#E5E4DC",

  // ── Outline ──
  outline: "#72796F",
  outlineVariant: "#C2C9BD",

  // ── Status ──
  error: "#BA1A1A",
  onError: "#FFFFFF",
  errorContainer: "#FFDAD6",
  success: "#30D158",
  warning: "#FFD60A",
  starRating: "#F59E0B", // amber-500
  online: "#22C55E", // green-500
};

export const typography = {
  displayLarge: { fontFamily: "Outfit_700Bold", fontSize: 57, lineHeight: 64 },
  displayMedium: { fontFamily: "Outfit_700Bold", fontSize: 45, lineHeight: 52 },
  displaySmall: { fontFamily: "Outfit_700Bold", fontSize: 36, lineHeight: 44 },
  headlineLarge: { fontFamily: "Outfit_700Bold", fontSize: 32, lineHeight: 40 },
  headlineMedium: { fontFamily: "Outfit_700Bold", fontSize: 28, lineHeight: 36 },
  headlineSmall: { fontFamily: "Outfit_500Medium", fontSize: 24, lineHeight: 32 },
  titleLarge: { fontFamily: "Outfit_700Bold", fontSize: 22, lineHeight: 28 },
  titleMedium: { fontFamily: "Outfit_500Medium", fontSize: 16, lineHeight: 24 },
  titleSmall: { fontFamily: "Outfit_500Medium", fontSize: 14, lineHeight: 20 },
  bodyLarge: { fontFamily: "Outfit_400Regular", fontSize: 16, lineHeight: 24 },
  bodyMedium: { fontFamily: "Outfit_400Regular", fontSize: 14, lineHeight: 20 },
  bodySmall: { fontFamily: "Outfit_400Regular", fontSize: 12, lineHeight: 16 },
  labelLarge: { fontFamily: "Outfit_500Medium", fontSize: 14, lineHeight: 20 },
  labelMedium: { fontFamily: "Outfit_500Medium", fontSize: 12, lineHeight: 16 },
  labelSmall: { fontFamily: "Outfit_500Medium", fontSize: 11, lineHeight: 16 },
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  full: 9999,
};

export const elevation = {
  level1: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  level2: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  level3: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
};
