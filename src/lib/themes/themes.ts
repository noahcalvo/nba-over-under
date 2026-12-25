import type { TeamId } from "@/lib/types";
import type { TeamTheme } from "./types";

export const THEMES: Readonly<Record<TeamId, TeamTheme>> = {
  // Red, yellow and black since 1968 (the team's account): https://www.nba.com/news/hawks-unveil-new-uniforms-official-release
  // Feathers on the 2015 shorts: https://www.nba.com/hawks/features/atlanta-hawks-basketball-club-unveils-most-cutting-edge-uniform-pro-sports
  ATL: {
    teamId: "ATL",
    story: "Layered feathers like the ones on the 2015 shorts, in the torch red, yellow and black the Hawks have worn since arriving in Atlanta in 1968.",
    base: "#0d0a0b",
    tint: "#c23a45",
    accent: "#fdc944",
    brand: "#c8102e",
    brandStrong: "#ae0e28",
    brandInk: "#ffffff",
    highlight: 0.08,
    highlightSoft: 0.04,
    title: { italic: false, sizeAdjust: 0.49 },
  },
  BOS: {
    teamId: "BOS",
    story: "The parquet floor on deep green, with highlights in the color of its wood.",
    base: "#031009",
    tint: "#3f9a68",
    accent: "#e9c581",
    brand: "#00803f",
    brandStrong: "#006c35",
    brandInk: "#ffffff",
    highlight: 0.05,
    highlightSoft: 0.025,
    title: { italic: false, sizeAdjust: 0.45 },
  },
  // Black and white from the old subway signs: https://www.nba.com/nets/news/brooklyn_nets_unveil_black_and_white_team_colors_and_logos_120430.html
  // Herringbone down the sides: https://www.nba.com/nets/news/brooklyn-nets-unveil-2022-23-nba-statement-edition-uniform
  BKN: {
    teamId: "BKN",
    story: "Black and white borrowed from old New York subway signs, with the herringbone that has run down the sides of Nets uniforms.",
    base: "#090909",
    tint: "#9a9a9a",
    accent: "#ffffff",
    brand: "#f4f4f4",
    brandStrong: "#d6d6d6",
    brandInk: "#0a0a0a",
    highlight: 0.05,
    highlightSoft: 0.025,
    title: { italic: false, sizeAdjust: null },
  },
  // Alexander Julian's 1988 teal, purple and pinstripes: https://www.nba.com/hornets/news/the-often-imitated-never-duplicated-purple-and-teal-revolution
  // Honeycomb cells on later uniforms (no source puts them on the 1988 ones): https://www.nba.com/hornets/release-uniforms-083120
  CHA: {
    teamId: "CHA",
    story: "Teal and purple pinstripes from Alexander Julian's 1988 uniforms, over the honeycomb worn on later Hornets sets.",
    base: "#0d0a24",
    tint: "#6a5fd0",
    accent: "#3fd3da",
    brand: "#00808a",
    brandStrong: "#006e77",
    brandInk: "#ffffff",
    highlight: 0.07,
    highlightSoft: 0.035,
    title: { italic: false, sizeAdjust: null },
  },
  // Black with red pinstripes, 1995–96: https://africa.espn.com/nba/story/_/id/45909490/chicago-bulls-statement-edition-michael-jordan-red-pinstripes-uniforms
  // Diamonds on the sides of the shorts: https://www.stadiumgoods.com/products/nba-reload-2-0-swingman-shorts-1995-chicago-bulls-light-blue-188723
  CHI: {
    teamId: "CHI",
    story: "Red pinstripes on black from the 1995–96 alternate uniforms, with the diamond from the side of the shorts.",
    base: "#0b0a0b",
    tint: "#a35560",
    accent: "#ffc4bf",
    brand: "#ce1141",
    brandStrong: "#b30e39",
    brandInk: "#ffffff",
    highlight: 0.07,
    highlightSoft: 0.035,
    title: { italic: false, sizeAdjust: 0.54 },
  },
  // Wine and gold since 1970: https://www.nba.com/cavaliers/history/uniform-logo-history
  // The 1970 swordsman logo: https://logos-world.net/cleveland-cavaliers-logo/ (the sword through the "C" is from 2003)
  CLE: {
    teamId: "CLE",
    story: "Wine and gold from the first season in 1970, with crossed rapiers for the swashbuckler on that era's logo.",
    base: "#14060d",
    tint: "#b04a70",
    accent: "#f3bd55",
    brand: "#860038",
    brandStrong: "#990a45",
    brandInk: "#ffffff",
    highlight: 0.08,
    highlightSoft: 0.04,
    title: { italic: false, sizeAdjust: null },
  },
  MIN: {
    teamId: "MIN",
    story: "Green pines on black, from the Garnett-era alternate jersey, a look that came back in 2025–26 and shaped the 2026–27 uniforms.",
    base: "#060809",
    tint: "#4f7f8c",
    accent: "#a5dcff",
    brand: "#236fd6",
    brandStrong: "#2673db",
    brandInk: "#ffffff",
    highlight: 0.08,
    highlightSoft: 0.04,
    title: { italic: false, sizeAdjust: null },
  },
};
