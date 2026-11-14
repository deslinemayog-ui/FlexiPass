export const FONT_REGULAR = "AGaramondPro-Regular";
export const FONT_BOLD = "AGaramondPro-Bold";

export const typography = {
  heading1: {
    fontFamily: FONT_BOLD,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  heading2: {
    fontFamily: FONT_BOLD,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  heading3: {
    fontFamily: FONT_BOLD,
    fontSize: 18,
    lineHeight: 24,
  },
  subtitle1: {
    fontFamily: FONT_BOLD,
    fontSize: 16,
    lineHeight: 22,
  },
  subtitle2: {
    fontFamily: FONT_BOLD,
    fontSize: 14,
    lineHeight: 20,
  },
  body1: {
    fontFamily: FONT_REGULAR,
    fontSize: 15,
    lineHeight: 22,
  },
  body2: {
    fontFamily: FONT_REGULAR,
    fontSize: 13,
    lineHeight: 18,
  },
  caption: {
    fontFamily: FONT_REGULAR,
    fontSize: 11,
    lineHeight: 14,
  },
  button: {
    fontFamily: FONT_BOLD,
    fontSize: 15,
    lineHeight: 20,
  },
  currency: {
    fontFamily: FONT_BOLD,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
  },
} as const;

export type TypographyType = typeof typography;
