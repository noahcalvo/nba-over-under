import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { THEMES } from "./themes";

// next/font only runs inside Next's compiler, so the file is read rather than imported.
const source = readFileSync(new URL("../../app/theme-fonts.ts", import.meta.url), "utf8");

describe("theme assets", () => {
  it.each(Object.keys(THEMES))("%s has a title font", (id) => {
    expect(source).toMatch(new RegExp(`^  ${id}: \\w+\\.style\\.fontFamily,$`, "m"));
  });
});
