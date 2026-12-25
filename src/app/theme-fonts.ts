import {
  Archivo_Narrow,
  Cinzel,
  Germania_One,
  Josefin_Sans,
  Righteous,
  Rokkitt,
  Squada_One,
} from "next/font/google";
import type { TeamId } from "@/lib/types";

// One title face per theme. Not preloaded: a face is downloaded only where a themed title uses it.
const righteous = Righteous({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const rokkitt = Rokkitt({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const archivoNarrow = Archivo_Narrow({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const josefinSans = Josefin_Sans({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const squadaOne = Squada_One({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const cinzel = Cinzel({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const germaniaOne = Germania_One({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });

/** Each themed team's `font-family` value for `--font-title`. */
export const THEME_FONTS: Readonly<Record<TeamId, string>> = {
  ATL: righteous.style.fontFamily,
  BOS: rokkitt.style.fontFamily,
  BKN: archivoNarrow.style.fontFamily,
  CHA: josefinSans.style.fontFamily,
  CHI: squadaOne.style.fontFamily,
  CLE: cinzel.style.fontFamily,
  MIN: germaniaOne.style.fontFamily,
};
