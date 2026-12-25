import { describe, expect, it } from "vitest";
import { contrast, mix, okLabDistance, over } from "./color";

describe("contrast", () => {
  it("gives 21 for white on black, in either order", () => {
    expect(contrast("#ffffff", "#000000")).toBeCloseTo(21, 10);
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 10);
  });

  it("matches a known pair", () => {
    expect(contrast("#86f53c", "#0d1a2e")).toBeCloseTo(12.57, 2);
  });
});

describe("mix", () => {
  it("moves each channel the given share of the way, rounded to a byte", () => {
    expect(mix("#000000", "#ffffff", 0)).toBe("#000000");
    expect(mix("#000000", "#ffffff", 1)).toBe("#ffffff");
    expect(mix("#060809", "#4f7f8c", 0.14)).toBe("#10191b");
  });
});

describe("over", () => {
  it("composites a translucent color in sRGB", () => {
    expect(over("#ffffff", 0.5, "#000000")).toBe("#808080");
  });
});

describe("okLabDistance", () => {
  it("is zero for the same color", () => {
    expect(okLabDistance("#86f53c", "#86f53c")).toBe(0);
  });

  it("matches a known pair", () => {
    expect(okLabDistance("#ffd84a", "#86f53c")).toBeCloseTo(0.16, 2);
  });
});

describe("colors that are not #rrggbb", () => {
  it.each(["#fff", "red", "rgb(0 0 0)", ""])("rejects %j", (value) => {
    expect(() => contrast(value, "#000000")).toThrow(/#rrggbb/);
  });
});
