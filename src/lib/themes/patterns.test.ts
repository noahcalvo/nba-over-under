import { existsSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { TEAM_IDS } from "@/data/teams";

describe.each([...TEAM_IDS])("%s pattern", (id) => {
  const file = new URL(`../../../public/themes/patterns/${id}.svg`, import.meta.url);
  const svg = () => readFileSync(file, "utf8");

  it("exists", () => {
    expect(existsSync(file)).toBe(true);
  });

  it("is at most 6 KB gzipped", () => {
    expect(gzipSync(svg()).length).toBeLessThanOrEqual(6 * 1024);
  });

  it("has its own size", () => {
    expect(svg()).toMatch(/^<svg xmlns="[^"]+" width="(\d+)" height="(\d+)" viewBox="0 0 \1 \2">/);
  });

  it("holds only drawing: no script, image, text or outside reference", () => {
    expect(svg()).not.toMatch(/<script|<image|<text|href=|url\(/i);
    // The namespace is the only address an SVG file needs.
    expect(svg().replace('xmlns="http://www.w3.org/2000/svg"', "")).not.toMatch(/\/\//);
  });
});
