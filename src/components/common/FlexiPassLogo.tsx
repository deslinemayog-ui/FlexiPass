import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import { colors, FONT_BOLD, FONT_REGULAR } from "../../theme";

export interface FlexiPassIconProps {
  size?: number;
  width?: number;
  height?: number;
  style?: ViewStyle;
}

export const FlexiPassIcon: React.FC<FlexiPassIconProps> = ({
  size = 38,
  width,
  height,
  style,
}) => {
  const iconWidth = width ?? size;
  const iconHeight = height ?? size;

  return (
    <Svg
      width={iconWidth}
      height={iconHeight}
      viewBox="0 0 100 100"
      fill="none"
      style={style}
    >
      <Defs>
        <LinearGradient id="shieldGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#0F172A" />
          <Stop offset="50%" stopColor="#0D9488" />
          <Stop offset="100%" stopColor="#047857" />
        </LinearGradient>
        <LinearGradient id="goldGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#FDE68A" />
          <Stop offset="50%" stopColor="#F59E0B" />
          <Stop offset="100%" stopColor="#D97706" />
        </LinearGradient>
        <LinearGradient id="accentGrad" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#14B8A6" stopOpacity="0.8" />
          <Stop offset="100%" stopColor="#0F766E" stopOpacity="0.4" />
        </LinearGradient>
      </Defs>

      {/* Outer Shield Base */}
      <Path
        d="M50 6 C28 6 12 18 12 36 C12 66 50 94 50 94 C50 94 88 66 88 36 C88 18 72 6 50 6 Z"
        fill="url(#shieldGrad)"
      />

      {/* Inner Elegant Border Accent */}
      <Path
        d="M50 12 C33 12 18 22 18 38 C18 64 50 87 50 87 C50 87 82 64 82 38 C82 22 67 12 50 12 Z"
        stroke="url(#goldGrad)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />

      {/* Biometric Passport Globe Latitudes */}
      <Path
        d="M26 40 C34 32 66 32 74 40"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.35"
      />
      <Path
        d="M24 50 C33 42 67 42 76 50"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.45"
      />
      <Path
        d="M28 60 C38 52 62 52 72 60"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.35"
      />

      {/* Central Consular Star / Pass Crest */}
      <Path
        d="M50 26 L53 35 L62 35 L55 41 L57 50 L50 44 L43 50 L45 41 L38 35 L47 35 Z"
        fill="url(#goldGrad)"
      />

      {/* Digital Security Waves / Chip Indicator */}
      <Rect
        x="42"
        y="58"
        width="16"
        height="12"
        rx="3"
        fill="url(#goldGrad)"
        opacity="0.95"
      />
      <Path
        d="M45 64 H55 M50 58 V70"
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Sovereign Border Dot */}
      <Circle cx="50" cy="78" r="2.5" fill="#10B981" />
    </Svg>
  );
};

export const FlexiPassEmblem = FlexiPassIcon;

export interface FlexiPassLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "full" | "horizontal" | "icon";
  colorTheme?: "dark" | "light";
  style?: ViewStyle;
}

export const FlexiPassLogo: React.FC<FlexiPassLogoProps> = ({
  size = "md",
  variant = "horizontal",
  colorTheme = "light",
  style,
}) => {
  // Determine pixel dimensions based on size
  let iconSize = 36;
  let titleSize = 20;
  let subtitleSize = 9;

  switch (size) {
    case "sm":
      iconSize = 26;
      titleSize = 16;
      subtitleSize = 7.5;
      break;
    case "md":
      iconSize = 38;
      titleSize = 20;
      subtitleSize = 8.5;
      break;
    case "lg":
      iconSize = 52;
      titleSize = 26;
      subtitleSize = 10;
      break;
    case "xl":
      iconSize = 72;
      titleSize = 34;
      subtitleSize = 12;
      break;
  }

  const isDark = colorTheme === "dark";
  const titleColor = isDark ? "#FFFFFF" : "#0F172A";
  const subtitleColor = isDark ? "#94A3B8" : "#0D9488";

  if (variant === "icon") {
    return (
      <View style={[styles.container, style]}>
        <FlexiPassIcon size={iconSize} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        variant === "full" ? styles.columnLayout : styles.rowLayout,
        style,
      ]}
    >
      <FlexiPassIcon size={iconSize} />
      <View
        style={[
          styles.textBlock,
          variant === "full" ? styles.textBlockCentered : styles.textBlockRow,
        ]}
      >
        <View style={styles.titleRow}>
          <Text style={[styles.title, { fontSize: titleSize, color: titleColor }]}>
            Flexi<Text style={{ color: "#0D9488" }}>Pass</Text>
          </Text>
          <View style={styles.officialPill}>
            <Text style={styles.officialPillText}>GOV</Text>
          </View>
        </View>

        {variant === "full" && (
          <Text
            style={[
              styles.subtitle,
              { fontSize: subtitleSize, color: subtitleColor },
            ]}
          >
            EMERGENCY TRAVEL CREDENTIAL
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  rowLayout: {
    flexDirection: "row",
    alignItems: "center",
  },
  columnLayout: {
    flexDirection: "column",
    alignItems: "center",
  },
  textBlock: {
    justifyContent: "center",
  },
  textBlockRow: {
    marginLeft: 10,
  },
  textBlockCentered: {
    alignItems: "center",
    marginTop: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontFamily: FONT_BOLD,
    letterSpacing: -0.6,
  },
  officialPill: {
    marginLeft: 6,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    backgroundColor: "#0F172A",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#F59E0B",
  },
  officialPillText: {
    color: "#FDE68A",
    fontSize: 8,
    fontFamily: FONT_BOLD,
    letterSpacing: 0.8,
  },
  subtitle: {
    fontFamily: FONT_BOLD,
    letterSpacing: 1.2,
    marginTop: 2,
  },
});
