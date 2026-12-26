import { describe, expect, it } from "vitest";
import { seatStatus } from "@/lib/league/seat-status";

const seat = { id: "m2", displayName: "Ben" };
const context = { commissionerId: "m1", connected: ["m1", "m2"], rejoining: [] as string[] };

describe("seatStatus", () => {
  it("is joined when an account holds the seat", () => {
    expect(seatStatus(seat, context)).toBe("joined");
  });

  it("is no_account when the seat has a name but no account holds it", () => {
    expect(seatStatus(seat, { ...context, connected: ["m1"] })).toBe("no_account");
  });

  it("is rejoining while a reset seat's invite is pending", () => {
    expect(seatStatus(seat, { ...context, connected: ["m1"], rejoining: ["m2"] })).toBe("rejoining");
  });

  it("is open when nobody has claimed the seat", () => {
    expect(seatStatus({ id: "m2", displayName: null }, { ...context, connected: ["m1"] })).toBe("open");
  });

  it("is commissioner for the commissioner's seat", () => {
    expect(seatStatus({ id: "m1", displayName: "Ana" }, context)).toBe("commissioner");
  });
});
