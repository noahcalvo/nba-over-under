import { describe, expect, it } from "vitest";
import { newerReading } from "./sync";

describe("newerReading", () => {
  const saved = { team: "MIN", seenAt: 2000 };

  it("keeps the current reading over an older one, so an old page can't undo a save", () => {
    expect(newerReading(saved, { team: "BOS", seenAt: 1000 })).toBe(saved);
    expect(newerReading(saved, { team: null, seenAt: 1999 })).toBe(saved);
  });

  it("takes a newer one", () => {
    const later = { team: "BOS", seenAt: 2001 };
    expect(newerReading(saved, later)).toBe(later);
  });

  it("takes the first one, whatever its time", () => {
    const first = { team: "MIN", seenAt: 0 };
    expect(newerReading(null, first)).toBe(first);
  });

  it("takes a newer signed-out reading", () => {
    const signedOut = { team: null, seenAt: 3000 };
    expect(newerReading(saved, signedOut)).toBe(signedOut);
  });

  it("gives a tie to the incoming reading", () => {
    const tie = { team: "BOS", seenAt: 2000 };
    expect(newerReading(saved, tie)).toBe(tie);
  });
});
