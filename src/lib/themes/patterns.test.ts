import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { THEMES } from "./themes";

describe.each(Object.keys(THEMES))("%s pattern", (id) => {
  const svg = readFileSync(new URL(`../../../public/themes/patterns/${id}.svg`, import.meta.url), "utf8");

  it("is at most 6 KB gzipped", () => {
    expect(gzipSync(svg).length).toBeLessThanOrEqual(6 * 1024);
  });

  it("has its own size", () => {
    expect(svg).toMatch(/^<svg xmlns="[^"]+" width="(\d+)" height="(\d+)" viewBox="0 0 \1 \2">/);
  });

  it("holds only drawing: no script, image or outside reference", () => {
    expect(svg).not.toMatch(/<script|<image|href=|url\(/i);
  });
});
