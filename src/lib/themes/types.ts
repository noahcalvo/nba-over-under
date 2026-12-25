import type { TeamId } from "@/lib/types";

/** The color tokens a theme sets; each is `--color-<token>` in CSS. */
export const THEME_TOKENS = [
  "ink-950",
  "ink-900",
  "ink-850",
  "ink-800",
  "ink-700",
  "ink-600",
  "fog-50",
  "fog-300",
  "fog-400",
  "accent",
  "brand",
  "brand-strong",
  "brand-ink",
  "thumb",
  "link",
  "highlight",
  "highlight-soft",
] as const;

export type ThemeToken = (typeof THEME_TOKENS)[number];

export type ThemeTokens = Readonly<Record<ThemeToken, string>>;

/** A team's look as data. Colors are `#rrggbb`. */
export interface TeamTheme {
  teamId: TeamId;
  /** One sentence, shown in the picker. */
  story: string;
  /** The page color, and the color the other surfaces and the text are tinted toward. */
  base: string;
  tint: string;
  /** Highlighted text, icons, focus. */
  accent: string;
  /** Filled controls that carry a label, their hover, and the label. */
  brand: string;
  brandStrong: string;
  brandInk: string;
  /** Accent alpha behind a highlighted row, card or badge, 0–0.1. */
  highlight: number;
  highlightSoft: number;
  title: { italic: boolean; sizeAdjust: number | null };
}
