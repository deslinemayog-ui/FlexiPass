export const colors = {
  // Brand Colors
  primary: "#0F172A", // Deep Midnight Navy / Black for bold typography
  primaryDark: "#020617",
  primaryLight: "#1E293B",
  accent: "#0D9488", // Emerald Teal
  accentLight: "rgba(13, 148, 136, 0.12)",
  emerald: "#10B981",
  indigo: "#6366F1",

  // Pastel Lemon / Lime Balance Card Accent (From Dribbble reference)
  limeCard: "#EBF874",
  limeCardDark: "#DCEB5A",

  // Surfaces & Backgrounds
  background: "#E8F7F0",
  surface: "#FFFFFF",
  surfaceSubtle: "#F8FAFC",
  surfaceDark: "#0F172A",
  surfaceDarkCard: "#1E293B",

  // Text Colors
  text: "#0F172A",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  textWhite: "#FFFFFF",
  textWhiteSecondary: "#94A3B8",

  // Status & Feedback
  success: "#10B981",
  successLight: "#D1FAE5",
  warning: "#F59E0B",
  warningLight: "#FEF3C7",
  danger: "#EF4444",
  dangerLight: "#FEE2E2",
  info: "#3B82F6",
  infoLight: "#DBEAFE",

  // UI Elements
  border: "transparent",
  borderLight: "#F1F5F9",
  borderFocus: "#0D9488",
  divider: "#F1F5F9",
  shadow: "rgba(15, 23, 42, 0.06)",
  overlay: "rgba(15, 23, 42, 0.5)",

  // Specific financial pills
  zarBadge: "#0D9488",
  usdtBadge: "#26A17B",
  usdBadge: "#2563EB",
} as const;

export type ColorType = typeof colors;
