import { Germania_One } from "next/font/google";
import type { TeamId } from "@/lib/types";

// One title face per theme. Not preloaded: a face is downloaded only where a themed title uses it.
const germaniaOne = Germania_One({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });

/** Each themed team's `font-family` value for `--font-title`. */
export const THEME_FONTS: Readonly<Record<TeamId, string>> = {
  MIN: germaniaOne.style.fontFamily,
};
