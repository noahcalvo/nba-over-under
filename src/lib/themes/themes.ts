import type { TeamId } from "@/lib/types";
import type { TeamTheme } from "./types";

export const THEMES: Readonly<Record<TeamId, TeamTheme>> = {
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
