import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Pattern,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

interface IdCardIllustrationProps {
  width: number;
  height: number;
  style?: ViewStyle;
}

/**
 * High-security Guilloche & Consular Crest Vector Canvas for Official ID Card.
 * Features intricate undulating sinusoidal security waves, micro-line latitude arcs,
 * and a subtle gold-embossed consular emblem watermark.
 */
export const IdCardBackground: React.FC<IdCardIllustrationProps> = ({
  width,
  height,
  style,
}) => {
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          {/* Deep Sovereign Sapphire-Teal Gradient Base */}
          <LinearGradient id="idCardGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#0B132B" />
            <Stop offset="35%" stopColor="#1C2541" />
            <Stop offset="70%" stopColor="#0D9488" stopOpacity="0.85" />
            <Stop offset="100%" stopColor="#0F172A" />
          </LinearGradient>

          {/* Golden Ribbon Accent Gradient */}
          <LinearGradient id="goldRibbon" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0%" stopColor="#F59E0B" />
            <Stop offset="50%" stopColor="#FDE68A" />
            <Stop offset="100%" stopColor="#D97706" />
          </LinearGradient>

          {/* Radial Watermark Glow */}
          <RadialGradient id="crestGlow" cx="65%" cy="50%" rx="40%" ry="40%">
            <Stop offset="0%" stopColor="#38BDF8" stopOpacity="0.18" />
            <Stop offset="60%" stopColor="#0D9488" stopOpacity="0.08" />
            <Stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        {/* Card Background Base */}
        <Rect width={width} height={height} fill="url(#idCardGrad)" />

        {/* Radial Center Light Spill */}
        <Rect width={width} height={height} fill="url(#crestGlow)" />

        {/* ──── GUILLOCHE SECURITY PATTERN WAVES ──── */}
        <G opacity="0.3" stroke="#FDE68A" strokeWidth="0.8" fill="none">
          {/* Micro-line undulating sinusoidal waves */}
          <Path d={`M -20 ${height * 0.25} Q ${width * 0.25} ${height * 0.15}, ${width * 0.5} ${height * 0.3} T ${width + 20} ${height * 0.2}`} />
          <Path d={`M -20 ${height * 0.32} Q ${width * 0.25} ${height * 0.22}, ${width * 0.5} ${height * 0.37} T ${width + 20} ${height * 0.27}`} />
          <Path d={`M -20 ${height * 0.39} Q ${width * 0.25} ${height * 0.29}, ${width * 0.5} ${height * 0.44} T ${width + 20} ${height * 0.34}`} />
          <Path d={`M -20 ${height * 0.46} Q ${width * 0.25} ${height * 0.36}, ${width * 0.5} ${height * 0.51} T ${width + 20} ${height * 0.41}`} />
          <Path d={`M -20 ${height * 0.53} Q ${width * 0.25} ${height * 0.43}, ${width * 0.5} ${height * 0.58} T ${width + 20} ${height * 0.48}`} />
          <Path d={`M -20 ${height * 0.60} Q ${width * 0.25} ${height * 0.50}, ${width * 0.5} ${height * 0.65} T ${width + 20} ${height * 0.55}`} />
          <Path d={`M -20 ${height * 0.67} Q ${width * 0.25} ${height * 0.57}, ${width * 0.5} ${height * 0.72} T ${width + 20} ${height * 0.62}`} />
          <Path d={`M -20 ${height * 0.74} Q ${width * 0.25} ${height * 0.64}, ${width * 0.5} ${height * 0.79} T ${width + 20} ${height * 0.69}`} />
        </G>

        {/* Intersecting Teal Waves */}
        <G opacity="0.35" stroke="#38BDF8" strokeWidth="0.8" fill="none">
          <Path d={`M -20 ${height * 0.8} Q ${width * 0.3} ${height * 0.95}, ${width * 0.6} ${height * 0.75} T ${width + 20} ${height * 0.9}`} />
          <Path d={`M -20 ${height * 0.73} Q ${width * 0.3} ${height * 0.88}, ${width * 0.6} ${height * 0.68} T ${width + 20} ${height * 0.83}`} />
          <Path d={`M -20 ${height * 0.66} Q ${width * 0.3} ${height * 0.81}, ${width * 0.6} ${height * 0.61} T ${width + 20} ${height * 0.76}`} />
          <Path d={`M -20 ${height * 0.59} Q ${width * 0.3} ${height * 0.74}, ${width * 0.6} ${height * 0.54} T ${width + 20} ${height * 0.69}`} />
        </G>

        {/* Concentric Security Latitudinal Rings */}
        <G opacity="0.22" stroke="#FFFFFF" strokeWidth="0.75" fill="none">
          <Circle cx={width * 0.65} cy={height * 0.52} r={35} />
          <Circle cx={width * 0.65} cy={height * 0.52} r={55} strokeDasharray="3,3" />
          <Circle cx={width * 0.65} cy={height * 0.52} r={75} />
          <Circle cx={width * 0.65} cy={height * 0.52} r={95} strokeDasharray="2,4" />
        </G>

        {/* ──── EMBOSSED SOVEREIGN COAT OF ARMS WATERMARK ──── */}
        <G
          transform={`translate(${width * 0.65 - 32}, ${height * 0.52 - 32})`}
          opacity="0.18"
          stroke="#FDE68A"
          strokeWidth="1.6"
          fill="none"
        >
          {/* Shield Outline */}
          <Path d="M32 4 C18 4 8 12 8 24 C8 44 32 60 32 60 C32 60 56 44 56 24 C56 12 46 4 32 4 Z" />
          {/* Laurel Wreath */}
          <Path d="M12 28 C16 38 24 46 32 52 C40 46 48 38 52 28" />
          {/* Star of Sovereignty */}
          <Path
            d="M32 16 L34 22 L40 22 L35 26 L37 32 L32 28 L27 32 L29 26 L24 22 L30 22 Z"
            fill="#FDE68A"
          />
        </G>

        {/* Top Sovereign Micro-Ribbon Strip */}
        <Rect x="0" y="0" width={width} height="3" fill="url(#goldRibbon)" />
      </Svg>
    </View>
  );
};

/**
 * Photorealistic Laser-Etched Gold Smart Card Microchip with NFC Contactless Waves
 */
export const GoldSmartChip: React.FC = () => {
  return (
    <View style={chipStyles.container}>
      <Svg width="36" height="26" viewBox="0 0 36 26" fill="none">
        <Defs>
          <LinearGradient id="chipGold" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#FDE68A" />
            <Stop offset="40%" stopColor="#F59E0B" />
            <Stop offset="80%" stopColor="#D97706" />
            <Stop offset="100%" stopColor="#B45309" />
          </LinearGradient>
          <LinearGradient id="chipBevel" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <Stop offset="100%" stopColor="#78350F" stopOpacity="0.4" />
          </LinearGradient>
        </Defs>

        {/* Chip Base */}
        <Rect
          x="1"
          y="1"
          width="34"
          height="24"
          rx="4"
          fill="url(#chipGold)"
          stroke="#78350F"
          strokeWidth="0.8"
        />

        {/* Outer Bevel Highlight */}
        <Rect
          x="1.5"
          y="1.5"
          width="33"
          height="23"
          rx="3.5"
          stroke="url(#chipBevel)"
          strokeWidth="0.6"
          fill="none"
        />

        {/* Etched Circuit Traces */}
        <Rect x="12" y="7" width="12" height="12" rx="2" stroke="#78350F" strokeWidth="0.8" fill="none" />
        <Path d="M1 13 H12 M24 13 H35" stroke="#78350F" strokeWidth="0.8" />
        <Path d="M7 1 V7 M29 1 V7" stroke="#78350F" strokeWidth="0.8" />
        <Path d="M7 19 V25 M29 19 V25" stroke="#78350F" strokeWidth="0.8" />
        <Path d="M18 1 V7 M18 19 V25" stroke="#78350F" strokeWidth="0.8" />
      </Svg>
    </View>
  );
};

/**
 * Holographic Shimmering Security Seal Emblem
 */
export const HolographicSecuritySeal: React.FC = () => {
  return (
    <View style={sealStyles.container}>
      <Svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <Defs>
          <LinearGradient id="holoSheen" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
            <Stop offset="25%" stopColor="#A78BFA" stopOpacity="0.85" />
            <Stop offset="50%" stopColor="#34D399" stopOpacity="0.9" />
            <Stop offset="75%" stopColor="#FBBF24" stopOpacity="0.85" />
            <Stop offset="100%" stopColor="#F472B6" stopOpacity="0.9" />
          </LinearGradient>
        </Defs>

        {/* Outer Circular Hologram Ring */}
        <Circle cx="14" cy="14" r="13" stroke="url(#holoSheen)" strokeWidth="1.2" fill="rgba(15, 23, 42, 0.4)" />
        <Circle cx="14" cy="14" r="10" stroke="#FFFFFF" strokeWidth="0.6" strokeDasharray="1.5,1.5" opacity="0.8" />

        {/* Central Verified Emblem Star */}
        <Path
          d="M14 6 L16 11 L21 11 L17 15 L19 20 L14 17 L9 20 L11 15 L7 11 L12 11 Z"
          fill="url(#holoSheen)"
          opacity="0.95"
        />
      </Svg>
    </View>
  );
};

const chipStyles = StyleSheet.create({
  container: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.35,
    shadowRadius: 2,
    elevation: 3,
  },
});

const sealStyles = StyleSheet.create({
  container: {
    shadowColor: "#38BDF8",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
});
