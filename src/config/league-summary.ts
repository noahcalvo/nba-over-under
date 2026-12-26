export type DraftTier = "S" | "A" | "B" | "C" | "D" | "F";

/** The Overview's League Draft IQ tile: the tier for the points a league's undrafted sides add up to. Lower is better. */
export const DRAFT_IQ: { tiers: ReadonlyArray<{ tier: DraftTier; atMost: number }>; middle: DraftTier; bottom: { tier: DraftTier; atLeast: number } } = {
  /** Best first: the first tier whose `atMost` the total doesn't exceed. */
  tiers: [
    { tier: "S", atMost: -10 },
    { tier: "A", atMost: -5 },
    { tier: "B", atMost: 0 },
    { tier: "C", atMost: 5 },
  ],
  /** Above every `atMost`, below the bottom tier. */
  middle: "D",
  bottom: { tier: "F", atLeast: 10 },
};
