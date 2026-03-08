const NEON_GREEN = "#00FF88";
const HOLOGRAPHIC_BLUE = "#00CFFF";
const DEEP_BLACK = "#050508";
const SURFACE = "#0D0D1A";
const CARD = "#111122";
const CARD_BORDER = "#1E1E3A";
const TEXT_PRIMARY = "#E8E8FF";
const TEXT_SECONDARY = "#8888AA";
const GOLD = "#FFD700";
const DANGER = "#FF4466";

export const COLORS = {
  bg: DEEP_BLACK,
  surface: SURFACE,
  card: CARD,
  cardBorder: CARD_BORDER,

  neonGreen: NEON_GREEN,
  neonBlue: HOLOGRAPHIC_BLUE,
  gold: GOLD,
  danger: DANGER,
  purple: "#8B5CF6",
  orange: "#FF8C00",

  textPrimary: TEXT_PRIMARY,
  textSecondary: TEXT_SECONDARY,
  textMuted: "#555577",

  rankColors: {
    E: "#888899",
    D: "#22CC66",
    C: "#0099FF",
    B: "#9955FF",
    A: "#FFD700",
    S: "#FF6600",
    "S+": "#FF00AA",
  },

  xpBar: NEON_GREEN,
  xpBarBg: "#111122",
};

export default {
  light: {
    text: TEXT_PRIMARY,
    background: DEEP_BLACK,
    tint: NEON_GREEN,
    tabIconDefault: "#555577",
    tabIconSelected: NEON_GREEN,
  },
};
