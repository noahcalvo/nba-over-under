import {
  Archivo_Narrow,
  Barlow_Condensed,
  Bangers,
  Bevan,
  Big_Shoulders,
  Cinzel,
  Exo_2,
  Fjalla_One,
  Fredoka,
  Fugaz_One,
  Germania_One,
  Grenze,
  Josefin_Sans,
  Kanit,
  Khand,
  Libre_Caslon_Text,
  Lilita_One,
  Lobster,
  Passion_One,
  Pacifico,
  Playfair_Display,
  Poller_One,
  Racing_Sans_One,
  Righteous,
  Rokkitt,
  Russo_One,
  Saira_Condensed,
  Squada_One,
  Teko,
  Wellfleet,
} from "next/font/google";
import type { TeamId } from "@/lib/types";

// One title face per theme. Not preloaded: a face is downloaded only where a themed title uses it.
const righteous = Righteous({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const rokkitt = Rokkitt({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const archivoNarrow = Archivo_Narrow({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const josefinSans = Josefin_Sans({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const squadaOne = Squada_One({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const cinzel = Cinzel({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const exo2 = Exo_2({ weight: "700", style: "italic", subsets: ["latin"], preload: false, display: "swap" });
const lilitaOne = Lilita_One({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const racingSansOne = Racing_Sans_One({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const russoOne = Russo_One({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const bevan = Bevan({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const teko = Teko({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const lobster = Lobster({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const barlowCondensedItalic = Barlow_Condensed({ weight: "700", style: "italic", subsets: ["latin"], preload: false, display: "swap" });
const fjallaOne = Fjalla_One({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const pacifico = Pacifico({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const grenze = Grenze({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const playfairDisplay = Playfair_Display({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const germaniaOne = Germania_One({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const passionOne = Passion_One({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const bigShoulders = Big_Shoulders({ weight: "700", subsets: ["latin"], preload: false, display: "swap", adjustFontFallback: false });
const fugazOne = Fugaz_One({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const libreCaslonText = Libre_Caslon_Text({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const kanit = Kanit({ weight: "700", style: "italic", subsets: ["latin"], preload: false, display: "swap" });
const fredoka = Fredoka({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const khand = Khand({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });
const wellfleet = Wellfleet({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const bangers = Bangers({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const pollerOne = Poller_One({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
const sairaCondensed = Saira_Condensed({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });

/** Each themed team's `font-family` value for `--font-title`. */
export const THEME_FONTS: Readonly<Record<TeamId, string>> = {
  ATL: righteous.style.fontFamily,
  BOS: rokkitt.style.fontFamily,
  BKN: archivoNarrow.style.fontFamily,
  CHA: josefinSans.style.fontFamily,
  CHI: squadaOne.style.fontFamily,
  CLE: cinzel.style.fontFamily,
  DAL: bevan.style.fontFamily,
  DEN: russoOne.style.fontFamily,
  DET: teko.style.fontFamily,
  GSW: lilitaOne.style.fontFamily,
  HOU: exo2.style.fontFamily,
  IND: racingSansOne.style.fontFamily,
  LAC: lobster.style.fontFamily,
  LAL: barlowCondensedItalic.style.fontFamily,
  MEM: fjallaOne.style.fontFamily,
  MIA: pacifico.style.fontFamily,
  MIL: grenze.style.fontFamily,
  MIN: germaniaOne.style.fontFamily,
  NOP: playfairDisplay.style.fontFamily,
  NYK: passionOne.style.fontFamily,
  OKC: bigShoulders.style.fontFamily,
  ORL: fugazOne.style.fontFamily,
  PHI: libreCaslonText.style.fontFamily,
  PHX: kanit.style.fontFamily,
  POR: fredoka.style.fontFamily,
  SAC: khand.style.fontFamily,
  SAS: wellfleet.style.fontFamily,
  TOR: bangers.style.fontFamily,
  UTA: pollerOne.style.fontFamily,
  WAS: sairaCondensed.style.fontFamily,
};
