import React from "react";
import Svg, { Circle, Path, Rect, G } from "react-native-svg";
import { colors } from "../lib/theme";

interface IllustrationProps {
  size?: number;
  colorPrimary?: string;
  colorSecondary?: string;
}

const DEFAULT_SIZE = 200;

export function MapPinIllustration({
  size = DEFAULT_SIZE,
  colorPrimary = colors.actionPrimary,
  colorSecondary = colors.primaryContainer,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
      <Circle cx="100" cy="110" r="70" fill={colorSecondary} opacity="0.3" />
      <Rect x="40" y="140" width="120" height="20" rx="10" fill={colorSecondary} opacity="0.5" />
      <Path
        d="M100 30C75.147 30 55 50.147 55 75C55 110 100 160 100 160C100 160 145 110 145 75C145 50.147 124.853 30 100 30Z"
        fill={colorPrimary}
      />
      <Circle cx="100" cy="75" r="20" fill={colors.surface} />
      <Circle cx="60" cy="110" r="8" fill={colorSecondary} />
      <Circle cx="140" cy="80" r="12" fill={colorSecondary} />
    </Svg>
  );
}

export function BookingIllustration({
  size = DEFAULT_SIZE,
  colorPrimary = colors.actionPrimary,
  colorSecondary = colors.primaryContainer,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
      <Rect x="30" y="40" width="140" height="120" rx="30" fill={colorSecondary} opacity="0.3" />
      <Rect x="65" y="30" width="70" height="140" rx="16" fill={colorSecondary} />
      <Rect x="75" y="40" width="50" height="100" rx="8" fill={colors.surface} />
      <Rect x="85" y="150" width="30" height="4" rx="2" fill={colorSecondary} opacity="0.5" />
      <Circle cx="130" cy="120" r="35" fill={colorPrimary} />
      <Circle cx="130" cy="120" r="25" fill={colorSecondary} opacity="0.3" />
      <Path d="M130 100V120L145 130" stroke={colors.surface} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function SecurePaymentIllustration({
  size = DEFAULT_SIZE,
  colorPrimary = colors.actionPrimary,
  colorSecondary = colors.primaryContainer,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
      <Circle cx="100" cy="100" r="80" fill={colorSecondary} opacity="0.3" />
      <Path d="M100 25L45 50V95C45 138.3 68.4 178.6 100 195C131.6 178.6 155 138.3 155 95V50L100 25Z" fill={colorSecondary} />
      <Path d="M100 40L60 58V95C60 128.5 78.2 159.5 100 172C121.8 159.5 140 128.5 140 95V58L100 40Z" fill={colorPrimary} />
      <Path d="M80 105L95 120L125 80" stroke={colors.surface} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function ToolboxIllustration({
  size = DEFAULT_SIZE,
  colorPrimary = colors.actionPrimary,
  colorSecondary = colors.primaryContainer,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
      <Circle cx="100" cy="100" r="75" fill={colorSecondary} opacity="0.3" />
      {/* Toolbox handle */}
      <Path d="M70 70V50C70 44.4772 74.4772 40 80 40H120C125.523 40 130 44.4772 130 50V70" stroke={colorPrimary} strokeWidth="12" strokeLinecap="round" />
      {/* Toolbox body */}
      <Rect x="40" y="70" width="120" height="80" rx="12" fill={colorSecondary} />
      {/* Wrench overlay */}
      <Path d="M110 90L70 130" stroke={colors.surface} strokeWidth="14" strokeLinecap="round" />
      <Circle cx="110" cy="90" r="12" fill={colors.surface} />
      <Circle cx="110" cy="90" r="4" fill={colorSecondary} />
    </Svg>
  );
}

export function WalletIllustration({
  size = DEFAULT_SIZE,
  colorPrimary = colors.actionPrimary,
  colorSecondary = colors.primaryContainer,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
      <Rect x="40" y="50" width="120" height="100" rx="20" fill={colorSecondary} opacity="0.3" />
      {/* Wallet body */}
      <Rect x="30" y="60" width="140" height="90" rx="16" fill={colorSecondary} />
      {/* Flap */}
      <Path d="M30 60C30 51.1634 37.1634 44 46 44H154C162.837 44 170 51.1634 170 60V100L100 130L30 100V60Z" fill={colorPrimary} />
      {/* Naira Symbol Circle */}
      <Circle cx="100" cy="130" r="25" fill={colors.surface} />
      <Path d="M90 115V145M110 115V145M85 125H115M85 135H115" stroke={colorPrimary} strokeWidth="6" strokeLinecap="round" />
    </Svg>
  );
}

export function BadgeIllustration({
  size = DEFAULT_SIZE,
  colorPrimary = colors.actionPrimary,
  colorSecondary = colors.primaryContainer,
}: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
      {/* Starburst bg */}
      <Circle cx="100" cy="90" r="75" fill={colorSecondary} opacity="0.3" />
      {/* Ribbon tails */}
      <Path d="M60 120L45 180L80 150L60 120Z" fill={colorSecondary} />
      <Path d="M140 120L155 180L120 150L140 120Z" fill={colorSecondary} />
      {/* Main Badge */}
      <Circle cx="100" cy="90" r="50" fill={colorPrimary} />
      <Circle cx="100" cy="90" r="35" fill={colors.surface} />
      {/* Star inside */}
      <Path d="M100 70L107 85L124 87L111 99L114 115L100 107L86 115L89 99L76 87L93 85L100 70Z" fill={colorPrimary} />
    </Svg>
  );
}
