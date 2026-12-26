import { describe, expect, it } from "vitest";
import { spacedTicks, spreadLabels } from "@/lib/league-progress/labels";

describe("spreadLabels", () => {
  it("leaves separated labels where they are, in input order", () => {
    expect(spreadLabels([50, 10, 90], 12, 0, 100)).toEqual([50, 10, 90]);
  });

  it("separates tied labels around the wanted position, keeping input order", () => {
    expect(spreadLabels([50, 50, 50], 10, 0, 100)).toEqual([40, 50, 60]);
  });

  it("nudges nearly tied labels without swapping them", () => {
    expect(spreadLabels([52, 48], 10, 0, 100)).toEqual([55, 45]);
  });

  it("merges groups that run into each other", () => {
    expect(spreadLabels([10, 12, 22], 10, 0, 100)).toEqual([14 / 3, 14 / 3 + 10, 14 / 3 + 20]);
  });

  it("stays within the bounds", () => {
    expect(spreadLabels([0, 2], 10, 5, 100)).toEqual([5, 15]);
    expect(spreadLabels([99, 100], 10, 0, 100)).toEqual([90, 100]);
    expect(spreadLabels([-20], 10, 0, 100)).toEqual([0]);
  });

  it("spreads them evenly when they can't all fit", () => {
    expect(spreadLabels([9, 1, 5], 10, 0, 10)).toEqual([10, 0, 5]);
  });

  it("handles no labels", () => {
    expect(spreadLabels([], 10, 0, 100)).toEqual([]);
  });
});

describe("spacedTicks", () => {
  it("walks back from the last point, keeping those far enough apart", () => {
    expect(spacedTicks([0, 10, 20, 30, 40], 15)).toEqual([0, 2, 4]);
    expect(spacedTicks([0, 30, 60, 65], 30)).toEqual([0, 1, 3]);
  });

  it("keeps every point that has room, and always the last", () => {
    expect(spacedTicks([0, 10, 20], 10)).toEqual([0, 1, 2]);
    expect(spacedTicks([5], 100)).toEqual([0]);
    expect(spacedTicks([], 10)).toEqual([]);
  });
});
