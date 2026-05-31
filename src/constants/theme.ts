/**
 * BookSquare — Theme & Design Tokens
 *
 * Colors inspired by warm earthy tones (Ghana-friendly palette).
 * All monetary values display as GH₵.
 */

export const Colors = {
  // Primary palette
  primary: "#1B4332",       // deep forest green
  primaryLight: "#2D6A4F",
  primaryDark: "#081C15",

  // Accent
  accent: "#D4A373",        // warm gold
  accentLight: "#E9C46A",
  accentDark: "#B07D3B",

  // Status
  success: "#27AE60",
  warning: "#F39C12",
  danger: "#E74C3C",
  info: "#2980B9",

  // Invoice status
  paid: "#27AE60",
  partial: "#F39C12",
  unpaid: "#E74C3C",
  cancelled: "#95A5A6",

  // Neutrals
  background: "#FAFAF8",
  surface: "#FFFFFF",
  surfaceSecondary: "#F5F3EF",
  border: "#E8E4DD",
  borderLight: "#F0EDE8",

  // Text
  text: "#1A1A1A",
  textSecondary: "#6B6B6B",
  textTertiary: "#9B9B9B",
  textOnPrimary: "#FFFFFF",
  textOnAccent: "#1A1A1A",

  // Tab bar
  tabActive: "#1B4332",
  tabInactive: "#9B9B9B",
  tabBackground: "#FFFFFF",
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 26,
  hero: 34,
};

export const FontWeight = {
  regular: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
};
