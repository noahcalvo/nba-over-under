import { describe, expect, it } from "vitest";
import { progressSummary, rankByTotal } from "@/lib/league-progress/ranking";

const managers = [
  { id: "m1", seat: 0, displayName: "Ann" },
  { id: "m2", seat: 1, displayName: null },
  { id: "m3", seat: 2, displayName: "Cy" },
];

describe("rankByTotal", () => {
  it("orders by unrounded total, highest first, ties in manager order", () => {
    const ranked = rankByTotal(managers, { m1: 1.01, m2: 1.04, m3: 1.04 });
    expect(ranked.map((entry) => [entry.manager.id, entry.total])).toEqual([
      ["m2", 1.04],
      ["m3", 1.04],
      ["m1", 1.01],
    ]);
  });
});

describe("progressSummary", () => {
  const latest = { day: "2026-12-26", totals: { m1: -2, m2: 3.25, m3: 0 } };

  it("gives the date range and the latest totals in rank order", () => {
    const first = { day: "2026-10-25", totals: { m1: 0, m2: 0, m3: 0 } };
    expect(progressSummary([first, latest], managers)).toBe(
      "Projected points, Oct 25 to Dec 26. Latest: Manager 2 +3.3, Cy 0.0, Ann −2.0.",
    );
  });

  it("names a single day once", () => {
    expect(progressSummary([latest], managers)).toBe(
      "Projected points, Dec 26. Latest: Manager 2 +3.3, Cy 0.0, Ann −2.0.",
    );
  });
});
