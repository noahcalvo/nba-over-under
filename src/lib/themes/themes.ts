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
  // The stitching is this theme's own western flourish, not a claim about a uniform.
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
    title: { italic: false, sizeAdjust: 0.56 },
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
  // The same, independently ("ketchup and mustard"): https://news.sportslogos.net/2026/10/20/every-new-uniform-logo-court-design-and-jersey-patch-for-the-2026-27-nba-season/basketball/
  // Red and yellow return, with "Championship Yellow" for the 1994 and 1995 titles: https://www.si.com/nba/rockets/onsi/more-details-on-the-design-of-the-rockets-new-uniforms-and-logo
  // NASA's Johnson Space Center: https://abc13.com/post/houston-rockets-unveil-new-uniforms-updated-logo/19234240/
  HOU: {
    teamId: "HOU",
    story: "Red and Championship Yellow from the 1994 and 1995 title years, back for 2026–27, with rockets and stars for Houston, Space City.",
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
    story: "Signal flags that spell L, A, C, as down the sides of the red uniforms introduced for 2024–25, which we pair with the team's pacific blue.",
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
  // Stripes for the grooves on Stax's records, independently: https://andscape.com/features/memphis-grizzlies-to-celebrate-legendary-isaac-hayes-with-special-uniforms/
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
    story: "Graded green bars like the “Irish Rainbow” down the sides of Bucks uniforms from 1977 to 1993, with a middle bar we colored Cream City cream.",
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
  // The "NYK Subway Token" logo, introduced 1995–96: https://www.nba.com/knicks/knicks-logos
  // The token logo launched in 1995: https://www.espn.com/blog/new-york/knicks/post/_/id/24451/knicks-logo-architect-reflects-20-years-later
  // Mosaic tile signs in New York subway stations: https://en.wikipedia.org/wiki/New_York_City_Subway_tiles
  NYK: {
    teamId: "NYK",
    story: "A subway station wall of blue tile with an orange and cream mosaic border, a nod to the subway-token logo the Knicks introduced in 1995–96.",
    base: "#050e24",
    tint: "#3f70c8",
    accent: "#ff9c4a",
    brand: "#f58426",
    brandStrong: "#e0741a",
    brandInk: "#160a02",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: false, sizeAdjust: 0.55 },
  },
  // Yellow for the sun, red-orange for the sunset, said at the 2008 unveiling: https://www.espn.co.uk/nba/news/story?id=3568051
  OKC: {
    teamId: "OKC",
    story: "An Oklahoma sunset split by a thunderbolt: when the team chose its colors in 2008, yellow stood for the sun and red-orange for the sunset.",
    base: "#041022",
    tint: "#3470ac",
    accent: "#6cc3ff",
    brand: "#007ac1",
    brandStrong: "#0069a8",
    brandInk: "#ffffff",
    highlight: 0.045,
    highlightSoft: 0.022,
    title: { italic: false, sizeAdjust: 0.63 },
  },
  // 1989: pinstripes, silver stars in the lettering and on the shorts: https://www.nba.com/magic/email/cj
  // Pinstripes and a star on the shorts again for 2025–26: https://www.nba.com/news/magic-unveil-new-logo-uniforms-2025-26
  ORL: {
    teamId: "ORL",
    story: "Pinstripes and stars from the first uniforms of 1989, both brought back in the 2025 redesign.",
    base: "#060a14",
    tint: "#4a70b8",
    accent: "#92bdff",
    brand: "#0a63dc",
    brandStrong: "#0855c0",
    brandInk: "#ffffff",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: false, sizeAdjust: null },
  },
  // 13 stars for the colonies on the 1963–65 shorts: https://bleacherreport.com/articles/1738722-ranking-the-best-jersey-designs-in-philadelphia-76ers-history
  // The circle of stars on those shorts: https://www.nba.com/sixers/76ers-jersey-history
  // The Declaration was set in Caslon: https://www.library.upenn.edu/events/typography-independence/makers-blog/printing-and-type
  PHI: {
    teamId: "PHI",
    story: "A ring of 13 stars for the 13 colonies, as on the 1963–65 shorts, and titles in Caslon, the type of the first printed Declaration of Independence.",
    base: "#060f29",
    tint: "#4260ae",
    accent: "#b3c8ff",
    brand: "#d8143f",
    brandStrong: "#b91036",
    brandInk: "#ffffff",
    highlight: 0.045,
    highlightSoft: 0.022,
    title: { italic: false, sizeAdjust: 0.49 },
  },
  // Sunburst uniforms on purple, debuted 7 November 1992 in Charles Barkley's first game as a Sun: https://www.nba.com/suns/news/they-re-back
  // Debut in the 7 November 1992 opener, in which Barkley scored 37: https://cronkitenews.azpbs.org/2022/10/25/phoenix-suns-throwback-sunburst-jersey/
  PHX: {
    teamId: "PHX",
    story: "A sunburst on purple, for the uniforms that debuted in 1992 in Charles Barkley's first regular-season game as a Sun.",
    base: "#130a2a",
    tint: "#6a48c0",
    accent: "#ffa53d",
    brand: "#e56020",
    brandStrong: "#cc5419",
    brandInk: "#180800",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: true, sizeAdjust: null },
  },
  // Ramsay's "trademark polyester plaid jacket": https://www.si.com/si-wire/2014/04/30/trail-blazers-wear-plaid-patches-honoring-dr-jack-ramsay
  // Red and black plaid side panel on the 2021–22 City uniform, for him: https://www.nba.com/blazers/forwardcenter/team-celebrates-history-and-consistency-2021-22-city-edition-uniforms
  POR: {
    teamId: "POR",
    story: "Plaid for Dr. Jack Ramsay's sideline jackets, in red and black like the plaid side panels of the 2021–22 City uniforms.",
    base: "#0c0a0a",
    tint: "#a05050",
    accent: "#f1e4d2",
    brand: "#c4232c",
    brandStrong: "#a81c25",
    brandInk: "#ffffff",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: false, sizeAdjust: null },
  },
  // Half black, half purple alternates from 1994–95, with purple and white checkered flag side panels, kept until 1997:
  // https://en.wikipedia.org/wiki/1994%E2%80%9395_Sacramento_Kings_season
  // The same years: https://www.sportslogos.net/logos/view/cxn2wgcl8onwair6oo25ezrmy/Sacramento_Kings/1995/Alternate_Uniform
  // Buttons are silver, not purple: a purple button would read as an Under control.
  SAC: {
    teamId: "SAC",
    story: "A nod to the checkered-flag side panels of the half-black, half-purple alternate uniforms the Kings wore from 1994 to 1997.",
    base: "#0b0917",
    tint: "#5c4cb0",
    accent: "#cfd6de",
    brand: "#cfd6de",
    brandStrong: "#b7bfca",
    brandInk: "#150c24",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: false, sizeAdjust: null },
  },
  // Fiesta colors on the warm-ups from 1989–90 to 1996–97, not on a game jersey until 2020–21:
  // https://www.nba.com/spurs/spurs-unveil-fiesta-themed-nike-city-edition-uniforms-ahead-2020-21-season
  // https://www.theringer.com/2020/12/04/nba/san-antonio-spurs-fiesta-jerseys
  // The warm-up jackets' paintbrush stroke: https://www.ksat.com/news/local/2025/11/04/san-antonio-spurs-unveil-city-edition-uniforms-new-court-with-fiesta-themed-colors
  SAS: {
    teamId: "SAS",
    story: "Silver and black, with paintbrush streaks in the turquoise, pink and orange Fiesta colors of the warm-ups the Spurs wore from 1989 to 1997.",
    base: "#090a0b",
    tint: "#7f8c94",
    accent: "#d3dde3",
    brand: "#c4ced4",
    brandStrong: "#abb7bf",
    brandInk: "#0a0c0e",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: false, sizeAdjust: 0.48 },
  },
  // Claw-cut pinstripes on the purple uniform of 1995: https://99percentinvisible.org/episode/the-barney-design/
  // Purple road uniforms with zig-zag pinstripes, 1995: https://en.wikipedia.org/wiki/1995%E2%80%9396_Toronto_Raptors_season
  // "Naismith silver" among the first colors, for James Naismith: https://globalnews.ca/news/5325010/toronto-raptors-throwback-jersey-name
  // The three red slashes are this theme's own.
  TOR: {
    teamId: "TOR",
    story: "Claw-cut pinstripes like those on the purple uniforms the Raptors started out in, in 1995, torn across by three red slashes of our own.",
    base: "#0f0a24",
    tint: "#5f42c8",
    accent: "#d0d5e0",
    brand: "#ce1141",
    brandStrong: "#b20e38",
    brandInk: "#ffffff",
    highlight: 0.06,
    highlightSoft: 0.03,
    title: { italic: false, sizeAdjust: null },
  },
  // A white-to-purple gradient mountain range with teal and copper trim, worn from 1996 to 2004:
  // https://www.sltrib.com/sports/2019/08/28/jazz-confirm-return/
  // https://www.nba.com/news/jazz-introduce-updated-color-scheme-with-new-set-of-uniforms
  // Sky blue highlights are this theme's choice.
  UTA: {
    teamId: "UTA",
    story: "The mountains of the purple uniforms worn from 1996 to 2004: a white range fading into purple, with teal and copper trim.",
    base: "#0e0a1e",
    tint: "#6a55b0",
    accent: "#7fd0ff",
    brand: "#7fd0ff",
    brandStrong: "#69bdf0",
    brandInk: "#0a1420",
    highlight: 0.05,
    highlightSoft: 0.025,
    title: { italic: false, sizeAdjust: 0.42 },
  },
  // Two horizontal bars on the front of the jerseys (1973–87) and three stars on each leg (1973–85):
  // https://news.sportslogos.net/2024/06/21/washington-wizards-unveil-2024-25-statement-edition-uniforms/basketball/
  // Both on one page, the bars red on the later uniforms that nod to them: https://en.wikipedia.org/wiki/Washington_Wizards
  // Red bars across the front, pictured on the NBA Store's 1977/78 Wes Unseld reproduction:
  // https://store.nba.com/washington-bullets/mens-washington-bullets-wes-unseld-mitchell-and-ness-blue-1977/78-hardwood-classics-nba-75th-anniversary-diamond-swingman-jersey/t-35208170+p-0416956949912+z-9-4192570061
  // Red, white and blue "stars and stripes": https://www.nba.com/wizards/jersey-timeline
  WAS: {
    teamId: "WAS",
    story: "The Bullets' stars and stripes: two red bars from the front of their jerseys and three stars from each leg of their shorts, first worn in 1973.",
    base: "#061028",
    tint: "#4a68b0",
    accent: "#c6d5f5",
    brand: "#d01533",
    brandStrong: "#b1112b",
    brandInk: "#ffffff",
    highlight: 0.05,
    highlightSoft: 0.025,
    title: { italic: false, sizeAdjust: null },
  },
};
