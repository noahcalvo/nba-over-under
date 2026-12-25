import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { THEME } from "@/config/theme";
import { contrast } from "./color";
import { cssColor, globalsCssTokens } from "./globals-css";
import { DISABLED_FILL, themeChecks, themeFailures, TRANSLUCENT_LAYERS } from "./rules";
import { THEMES } from "./themes";
import { DEFAULT_TOKENS, FIXED_COLORS, themeTokens } from "./tokens";
import { THEME_TOKENS } from "./types";

describe("fixed colors", () => {
  it.each(Object.entries(FIXED_COLORS))("%s is the value in globals.css", (name, value) => {
    expect(cssColor(name)).toBe(value);
  });
});

describe("default tokens", () => {
  it("are the values in globals.css", () => {
    expect(DEFAULT_TOKENS).toEqual(globalsCssTokens());
  });
});

describe("themeTokens", () => {
  const tokens = themeTokens(THEMES.MIN);

  it("has exactly the themed tokens", () => {
    expect(Object.keys(tokens).sort()).toEqual([...THEME_TOKENS].sort());
  });

  it("builds the ramp and the text from base and tint", () => {
    expect(tokens).toMatchObject({
      "ink-950": "#060809",
      "ink-900": "#0a0e10",
      "ink-850": "#0d1315",
      "ink-800": "#10191b",
      "ink-700": "#172327",
      "ink-600": "#2c464d",
      "fog-50": "#f6f9f9",
      "fog-300": "#b9c5d1",
      "fog-400": "#99a7b7",
    });
  });

  it("derives link, thumb and the highlights", () => {
    expect(tokens.link).toBe(tokens.accent);
    expect(tokens.thumb).toBe(tokens["ink-950"]);
    expect(tokens.highlight).toBe(`rgb(165 220 255 / ${THEMES.MIN.highlight})`);
    expect(tokens["highlight-soft"]).toBe(`rgb(165 220 255 / ${THEMES.MIN.highlightSoft})`);
  });
});

describe("themes", () => {
  it.each(Object.entries(THEMES))("%s is stored under its own team id", (id, theme) => {
    expect(theme.teamId).toBe(id);
  });

  it.each(Object.values(THEMES))("$teamId keeps its highlight strengths within 0 to 0.1", (theme) => {
    for (const alpha of [theme.highlight, theme.highlightSoft]) {
      expect(alpha).toBeGreaterThanOrEqual(0);
      expect(alpha).toBeLessThanOrEqual(0.1);
    }
  });

  it.each(Object.values(THEMES))("$teamId meets every rule", (theme) => {
    expect(themeFailures(themeTokens(theme))).toEqual([]);
  });

  // Browsers mix and composite the generated `color-mix` without the rounding to a byte above.
  it.each(Object.values(THEMES))("$teamId meets every rule unrounded too", (theme) => {
    expect(themeFailures(themeTokens(theme, { exact: true }), { exact: true })).toEqual([]);
  });
});

/** Every check, written out here so that one dropped from the rules fails this list. */
function expectedChecks(): string[] {
  const surfaces = [
    "ink-950",
    "ink-900",
    "ink-850",
    "ink-800",
    "highlight over ink-950",
    "highlight over ink-900",
    "highlight over ink-850",
    "highlight-soft over ink-950",
    "highlight-soft over ink-900",
    "highlight-soft over ink-850",
  ];
  const texts = ["fog-50", "fog-300", "fog-400", "accent", "link", "over", "under", "positive", "negative"];
  const badges = [
    "positive on positive 10%",
    "positive on positive 15%",
    "negative on negative 10%",
    "negative on negative 15%",
  ];
  const frames = [
    { surface: "over 6%", own: "over" },
    { surface: "under 8%", own: "under" },
    { surface: "over-deep 20%", own: "over" },
    { surface: "under-deep 40%", own: "under" },
  ];
  return [
    ...texts.flatMap((text) => surfaces.map((surface) => `text: ${text} on ${surface}`)),
    "text: accent on accent 15% over ink-850",
    "text: accent on highlight over highlight over ink-850",
    "text: accent on highlight over highlight-soft over ink-900",
    ...badges.flatMap((badge) => ["ink-950", "ink-900", "ink-850"].map((ink) => `text: ${badge} over ${ink}`)),
    ...frames.flatMap(({ surface, own }) =>
      ["fog-50", "fog-300", "fog-400", "positive", "negative", own].map((text) => `text: ${text} on ${surface} over ink-850`),
    ),
    ...["ink-950", "ink-900", "ink-850"].flatMap((ink) => [
      `text: over on over 20% over ${ink}`,
      `text: under-ink on under 30% over ${ink}`,
    ]),
    "edge: ink-600 on ink-850",
    "button: brand-ink on brand",
    "button: brand-ink on brand-strong",
    ...["accent", "progress"].flatMap((shape) => surfaces.map((surface) => `shape: ${shape} on ${surface}`)),
    "distinct: accent vs over",
    "distinct: accent vs under",
    "distinct: accent vs negative",
  ];
}

// The default look fades a disabled button instead, so this is a rule for themes alone.
describe("a disabled filled control", () => {
  it.each(Object.values(THEMES))("$teamId keeps its label readable", (theme) => {
    const tokens = themeTokens(theme);
    expect(contrast(tokens[DISABLED_FILL.text], tokens[DISABLED_FILL.surface])).toBeGreaterThanOrEqual(THEME.minDisabledText);
  });
});

describe("themeChecks", () => {
  const min = themeTokens(THEMES.MIN);
  const names = (checks: ReturnType<typeof themeChecks>) => checks.map(({ rule, pair }) => `${rule}: ${pair}`);

  it("checks exactly these pairs", () => {
    expect(names(themeChecks(min)).sort()).toEqual(expectedChecks().sort());
  });

  it("leaves only the distinct rule out when asked", () => {
    expect(names(themeChecks(min, { distinct: false })).sort()).toEqual(
      expectedChecks()
        .filter((name) => !name.startsWith("distinct"))
        .sort(),
    );
  });

  it("holds each rule to its own threshold", () => {
    const thresholds = new Set(themeChecks(min).map((check) => `${check.rule} ${check.min}`));
    expect([...thresholds].sort()).toEqual(["button 4.5", "distinct 0.15", "edge 1.5", "shape 3", "text 4.5"]);
  });

  it.each([
    ["accent on highlight over highlight over ink-850", 8.98],
    ["accent on highlight over highlight-soft over ink-900", 10.48],
    ["negative on negative 15% over ink-850", 4.95],
    ["fog-400 on under-deep 40% over ink-850", 7.14],
  ])("composites %s", (pair, ratio) => {
    expect(themeChecks(min).find((check) => check.pair === pair)?.value).toBeCloseTo(ratio, 2);
  });
});

describe("themeFailures", () => {
  const min = themeTokens(THEMES.MIN);

  it("lists exactly the default look's known exceptions", () => {
    const failures = themeFailures(DEFAULT_TOKENS, { distinct: false });
    expect(failures.map(({ rule, pair, value }) => `${rule}: ${pair} ${value.toFixed(2)}`)).toEqual([
      "text: under on highlight over ink-900 4.22",
      "text: under on highlight over ink-850 3.95",
      "text: under on highlight-soft over ink-850 4.46",
      "text: negative on highlight over ink-850 4.34",
    ]);
  });

  it("reports an accent that reads as Under", () => {
    const tokens = themeTokens({ ...THEMES.MIN, accent: "#9b6bff" });
    expect(themeFailures(tokens)).toContainEqual({ rule: "distinct", pair: "accent vs under", value: 0 });
    expect(themeFailures(tokens, { distinct: false }).map((failure) => failure.rule)).not.toContain("distinct");
  });

  it("reports unreadable button text on the fill and on its hover", () => {
    const failures = themeFailures({ ...min, "brand-ink": min.brand });
    expect(failures).toContainEqual({ rule: "button", pair: "brand-ink on brand", value: 1 });
    expect(failures.map((failure) => failure.pair)).toContain("brand-ink on brand-strong");
  });

  it("reports an accent too faint to see as a shape", () => {
    const pairs = themeFailures({ ...min, accent: min["ink-800"] })
      .filter((failure) => failure.rule === "shape")
      .map((failure) => failure.pair);
    expect(pairs).toEqual([
      "accent on ink-950",
      "accent on ink-900",
      "accent on ink-850",
      "accent on ink-800",
      "accent on highlight over ink-950",
      "accent on highlight over ink-900",
      "accent on highlight over ink-850",
      "accent on highlight-soft over ink-950",
      "accent on highlight-soft over ink-900",
      "accent on highlight-soft over ink-850",
    ]);
  });

  it("reports an input outline too faint to find", () => {
    expect(themeFailures({ ...min, "ink-600": min["ink-850"] })).toContainEqual({
      rule: "edge",
      pair: "ink-600 on ink-850",
      value: 1,
    });
  });

  it("refuses a highlight it cannot composite", () => {
    expect(() => themeFailures({ ...min, highlight: "#ffffff" })).toThrow(/highlight/);
  });
});

// A tint under text changes its contrast, so each one a component paints has to be among the checks.
describe("translucent layers", () => {
  const LAYER = /\b(?:bg|from|via|to)-((?:accent|highlight(?:-soft)?|over(?:-deep|-ink)?|under(?:-deep|-ink)?|positive|negative)\/(?:\[[\d.]+\]|\d+))/g;
  const src = fileURLToPath(new URL("../../", import.meta.url));

  it("are all listed in rules.ts", () => {
    const used = ["components", "app"].flatMap((folder) =>
      readdirSync(join(src, folder), { recursive: true, encoding: "utf8" })
        .filter((file) => /\.tsx?$/.test(file) && !file.includes(".test."))
        .flatMap((file) =>
          [...readFileSync(join(src, folder, file), "utf8").matchAll(LAYER)].map(([, layer]) => ({ file, layer })),
        ),
    );
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter(({ layer }) => !TRANSLUCENT_LAYERS.includes(layer))).toEqual([]);
  });
});
