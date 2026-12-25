import type { TeamId } from "@/lib/types";
import type { TeamTheme } from "./types";

export const THEMES: Readonly<Record<TeamId, TeamTheme>> = {
  // Red with yellow from 1972, black added 1992, the three back since 2020: https://en.wikipedia.org/wiki/Atlanta_Hawks
  // Feathers down one leg of the 2015 shorts: https://www.nba.com/hawks/features/atlanta-hawks-basketball-club-unveils-most-cutting-edge-uniform-pro-sports
  ATL: {
    teamId: "ATL",
    story: "Layered feathers like the ones on the 2015 shorts, in Hawks torch red, yellow and black.",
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
  // A "cell pattern" on later uniforms ("honeycomb" is our word for it; no source puts it on the 1988 ones): https://www.nba.com/hornets/release-uniforms-083120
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
  // The 1995–96 black uniform had red pinstripes and no diamond on the shorts; the diamond is from the red and white
  // uniforms, back to the first ones: https://en.wikipedia.org/wiki/Chicago_Bulls
  CHI: {
    teamId: "CHI",
    story: "Red pinstripes on black from the 1995–96 alternates, joined with the diamond from the shorts of the Bulls' red and white uniforms.",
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
  // Don Carter, co-founder; his hat is the one on the "M": https://www.nba.com/mavs/remembering-don-carter-the-original-maverick
  // Hat logo and green until 2001–02: https://en.wikipedia.org/wiki/Dallas_Mavericks
  // The stitching and yoke are this theme's own western flourish, not a claim about a uniform.
  DAL: {
    teamId: "DAL",
    story: "Co-founder Don Carter's cowboy hat, which topped the M in the Mavericks' first logo, with the green of those years and western-shirt stitching.",
    base: "#05101f",
    tint: "#3f7fc4",
    accent: "#74bcff",
    brand: "#0064b1",
    brandStrong: "#00558f",
    brandInk: "#ffffff",
    highlight: 0.05,
    highlightSoft: 0.025,
    title: { italic: false, sizeAdjust: 0.48 },
  },
  // Skyline, Rocky Mountains and rainbow, 1981–82 to 1992–93: https://www.nba.com/nuggets/news/denver-nuggets-city-edition-jerseys-110118
  DEN: {
    teamId: "DEN",
    story: "The rainbow, city and Rocky Mountains of the Rainbow Skyline uniforms, worn from 1981–82 through 1992–93.",
    base: "#070f20",
    tint: "#4a72b8",
    accent: "#ffcf4d",
    brand: "#ffc627",
    brandStrong: "#e6b123",
    brandInk: "#14100a",
    highlight: 0.05,
    highlightSoft: 0.025,
    title: { italic: false, sizeAdjust: null },
  },
  // Teal road uniforms of 1996–2001 and their flaming horsehead: https://www.nba.com/pistons/news/return-of-the-teal-pistons-reintroduce-teal-jerseys-for-2022-23-season
  DET: {
    teamId: "DET",
    story: "Teal from the 1996 to 2001 uniforms, with hot-rod flames for the flaming horse's head the Pistons wore on them.",
    base: "#030f12",
    tint: "#2f95a0",
    accent: "#4fd2d4",
    brand: "#00727c",
    brandStrong: "#005f68",
    brandInk: "#ffffff",
    highlight: 0.05,
    highlightSoft: 0.025,
    title: { italic: false, sizeAdjust: null },
  },
  // Golden Gate on the 1966–67 "The City" jersey, eastern span of the Bay Bridge in the logo:
  // https://www.nba.com/warriors/news/1920-jersey-designs-20190917
  GSW: {
    teamId: "GSW",
    story: "Suspension cables for the two bridges: the Golden Gate on “The City” jerseys of the 1960s and the Bay Bridge in today's logo.",
    base: "#050e25",
    tint: "#4a7ad0",
    accent: "#ffca4f",
    brand: "#fdb927",
    brandStrong: "#e5a619",
    brandInk: "#0b1430",
    highlight: 0.05,
    highlightSoft: 0.025,
    title: { italic: false, sizeAdjust: null },
  },
  // Red and yellow back for 2026–27: https://www.nba.com/news/rockets-unveil-new-uniforms-2026-27
  // "Championship Yellow", the 1994 and 1995 titles: https://www.si.com/nba/rockets/onsi/more-details-on-the-design-of-the-rockets-new-uniforms-and-logo
  // NASA's Johnson Space Center: https://abc13.com/post/houston-rockets-unveil-new-uniforms-updated-logo/19234240/
  HOU: {
    teamId: "HOU",
    story: "Red and Championship Yellow from the 1994 and 1995 title years, back for 2026–27, with rockets for the home of NASA's Johnson Space Center.",
    base: "#100708",
    tint: "#b84a50",
    accent: "#ffcc3d",
    brand: "#ce0e2d",
    brandStrong: "#b20c27",
    brandInk: "#ffffff",
    highlight: 0.08,
    highlightSoft: 0.04,
    title: { italic: true, sizeAdjust: null },
  },
  // Designed by Florence Griffith Joyner in 1989, worn 1990–91 to 1996–97: https://www.nba.com/pacers/news/story-behind-flo-jos
  // Two stripes widening to a triangle: https://bleacherreport.com/articles/1720866-ranking-the-best-jerseys-in-indiana-pacers-history
  IND: {
    teamId: "IND",
    story: "Two stripes widening into wedges, from the uniforms Florence Griffith Joyner designed in 1989, which the Pacers wore from 1990 to 1997.",
    base: "#050f24",
    tint: "#3f68b0",
    accent: "#ffc64d",
    brand: "#fdbb30",
    brandStrong: "#e3a622",
    brandInk: "#0a1430",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: false, sizeAdjust: null },
  },
  // Flags down the side panels of the red 2024–25 Statement uniforms, spelling LAC: https://news.sportslogos.net/2024/02/26/los-angeles-clippers-unveil-new-logos-uniforms-court-for-2024-25-season/basketball/
  // "Pacific blue" is the team's own color name: https://www.nba.com/news/clippers-unveil-new-unis-2024-25-season
  // The flags as drawn: https://commons.wikimedia.org/wiki/File:ICS_Lima.svg, ICS_Alfa.svg, ICS_Charlie.svg
  LAC: {
    teamId: "LAC",
    story: "Signal flags that spell L, A, C, as down the sides of the red uniforms introduced for 2024–25, with pacific blue highlights.",
    base: "#080c26",
    tint: "#5068b8",
    accent: "#8cc4f2",
    brand: "#c8102e",
    brandStrong: "#ae0e28",
    brandInk: "#ffffff",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: false, sizeAdjust: null },
  },
  // Purple called "Forum blue" until the early 1980s; four stars on the last Minneapolis uniforms: https://en.wikipedia.org/wiki/Logos_and_uniforms_of_the_Los_Angeles_Lakers
  // The Forum's flared columns and arcade: https://www.laconservancy.org/learn/historic-places/the-forum/
  // The Lakers played there from 1967 to 1999: https://en.wikipedia.org/wiki/Kia_Forum
  LAL: {
    teamId: "LAL",
    story: "Gold and “Forum blue” (which was purple), with the arcade around the Forum, the Lakers' home from 1967 to 1999, and stars like those on the last Minneapolis uniforms.",
    base: "#100920",
    tint: "#7e3fb4",
    accent: "#fdc545",
    brand: "#fdb927",
    brandStrong: "#e5a619",
    brandInk: "#1c0f33",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: true, sizeAdjust: null },
  },
  // Side stripes for the grooves in Stax's vinyl records, City uniforms of 2020–21: https://www.nba.com/news/memphis-pays-homage-to-its-music-history-with-city-edition-uniforms
  MEM: {
    teamId: "MEM",
    story: "Vinyl records for Stax, the Memphis soul label whose record grooves inspired the side stripes on the 2020–21 City uniforms.",
    base: "#090d22",
    tint: "#5d76a9",
    accent: "#a9c5f5",
    brand: "#7f9bd4",
    brandStrong: "#6f8cc8",
    brandInk: "#070b1c",
    highlight: 0.05,
    highlightSoft: 0.025,
    title: { italic: false, sizeAdjust: null },
  },
  // Laser fuchsia, blue gale and the Miami Arena script: https://www.nba.com/heat/news/heat-vice-nights-uniform-unveil
  // The sunset and palms are this theme's own; the team turned down a palm print: https://www.espn.in/nba/story/_/id/25516123/inside-new-miami-heat-vice-jerseys
  MIA: {
    teamId: "MIA",
    story: "Vice: the laser fuchsia and blue gale of the uniforms that borrowed their lettering from the old Miami Arena, under a neon sunset.",
    base: "#0b0a14",
    tint: "#7a4a90",
    accent: "#53d8ea",
    brand: "#f5359b",
    brandStrong: "#e02a8a",
    brandInk: "#14040d",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: false, sizeAdjust: 0.43 },
  },
  // The "Irish Rainbow", mainly shades of green, 1977 to 1993: https://news.sportslogos.net/2015/06/06/fear-the-deer-milwaukee-bucks-unveil-new-uniforms/basketball/
  // The side panel as drawn, bars grading to a white middle one: https://www.brewhoop.com/2024/8/27/24221805/milwaukee-bucks-jersey-rankings-team-history
  // Cream City cream is one of the team's colors: https://en.wikipedia.org/wiki/Milwaukee_Bucks
  MIL: {
    teamId: "MIL",
    story: "Graded green bars like the “Irish Rainbow” down the sides of Bucks uniforms from 1977 to 1993, with a Cream City cream middle.",
    base: "#041008",
    tint: "#3f7a50",
    accent: "#eee1c6",
    brand: "#eee1c6",
    brandStrong: "#d9cbad",
    brandInk: "#06210f",
    highlight: 0.04,
    highlightSoft: 0.02,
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
  // Iron galleries of the French Quarter: https://en.wikipedia.org/wiki/Gallery_(New_Orleans)
  // Blue and gold: https://www.nba.com/pelicans/news/benson-family-unveils-new-orleans-pelicans-colors-and-logos
  // Purple is a Mardi Gras color: https://en.wikipedia.org/wiki/Mardi_Gras_in_New_Orleans
  NOP: {
    teamId: "NOP",
    story: "Scrollwork like the iron balconies of the French Quarter, in Pelicans gold on navy with a touch of Mardi Gras purple.",
    base: "#060f22",
    tint: "#4a6090",
    accent: "#e6c98c",
    brand: "#c9a765",
    brandStrong: "#b59455",
    brandInk: "#0c1326",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: false, sizeAdjust: null },
  },
};
