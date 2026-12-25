import { channels, mix } from "./color";
import type { TeamTheme, ThemeTokens } from "./types";

/** Colors with a meaning, and the chart color: the same in every theme. They mirror `src/app/globals.css`. */
export const FIXED_COLORS = {
  over: "#86f53c",
  under: "#9b6bff",
  positive: "#86f53c",
  negative: "#ff4d6d",
  progress: "#2f8fff",
  "over-deep": "#17320c",
  "under-deep": "#2b1a5c",
} as const;

export function themeTokens(theme: TeamTheme): ThemeTokens {
  const ink = (share: number) => mix(theme.base, theme.tint, share);
  const [r, g, b] = channels(theme.accent);
  const tinted = (alpha: number) => `rgb(${r} ${g} ${b} / ${alpha})`;
  return {
    "ink-950": ink(0),
    "ink-900": ink(0.05),
    "ink-850": ink(0.09),
    "ink-800": ink(0.14),
    "ink-700": ink(0.23),
    "ink-600": ink(0.36),
    "fog-50": mix("#ffffff", theme.tint, 0.05),
    "fog-300": mix("#c8cfda", theme.tint, 0.12),
    "fog-400": mix("#a3adbd", theme.tint, 0.12),
    accent: theme.accent,
    brand: theme.brand,
    "brand-strong": theme.brandStrong,
    "brand-ink": theme.brandInk,
    thumb: ink(0),
    link: theme.accent,
    highlight: tinted(theme.highlight),
    "highlight-soft": tinted(theme.highlightSoft),
  };
}
