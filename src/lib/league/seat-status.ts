import type { Manager } from "@/lib/types";

/** `no_account`: the seat has a name, but no account holds it, so its manager's leagues don't include this one. */
export type SeatStatus = "commissioner" | "open" | "rejoining" | "no_account" | "joined";

/** What the commissioner sees about a seat. `connected`: seats an account holds. `rejoining`: seats with a pending seat invite. */
export function seatStatus(
  seat: Pick<Manager, "id" | "displayName">,
  { commissionerId, connected, rejoining }: { commissionerId: string; connected: readonly string[]; rejoining: readonly string[] },
): SeatStatus {
  if (seat.id === commissionerId) return "commissioner";
  if (seat.displayName === null) return "open";
  if (rejoining.includes(seat.id)) return "rejoining";
  return connected.includes(seat.id) ? "joined" : "no_account";
}
