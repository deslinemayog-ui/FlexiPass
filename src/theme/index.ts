import { colors } from './colors';
import { typography, FONT_BOLD, FONT_REGULAR } from './typography';
import { spacing } from './spacing';
import { radius } from './radius';
import { shadows } from './shadows';

export const theme = {
  colors,
  typography,
  spacing,
  radius,
  shadows,
};

export { colors, typography, spacing, radius, shadows, FONT_BOLD, FONT_REGULAR };
export type Theme = typeof theme;
