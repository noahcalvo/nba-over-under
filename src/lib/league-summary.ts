import { DRAFT_IQ, type DraftTier } from "@/config/league-summary";
import { picksAreFinal } from "@/lib/awards";
import { evaluateCall, type Basis, type CallEvaluation } from "@/lib/scoring";
import type { ScoredFade, Standings } from "@/lib/standings";
import type { DraftState, DraftStatus, Manager, Side, Team } from "@/lib/types";

// The Overview's league-wide tiles: what the whole league drafted, and what it left on the board.

const SIDES: readonly Side[] = ["OVER", "UNDER"];

/** Totals and scores are compared unrounded; this only absorbs floating-point noise. */
const TOLERANCE = 1e-9;

export interface UndraftedSide {
  team: Team;
  side: Side;
  evaluation: CallEvaluation;
}

/** Every side without a retained pick (a voided pick's side is undrafted), scored on the basis. */
export function undraftedSides(draft: Pick<DraftState, "picks">, teams: readonly Team[], basis: Basis): UndraftedSide[] {
  const drafted = new Set(draft.picks.map((pick) => `${pick.teamId}:${pick.side}`));
  return teams.flatMap((team) =>
    SIDES.filter((side) => !drafted.has(`${team.id}:${side}`)).map((side) => ({
      team,
      side,
      evaluation: evaluateCall(side, team, basis),
    })),
  );
}

/**
 * draft: the draft's picks aren't final yet. all_drafted: no side was left. no_games: an undrafted team hasn't played.
 * unsettled: an undrafted team hasn't finished its regular season.
 */
export type BoardPendingReason = "draft" | "all_drafted" | "no_games" | "unsettled";

interface BoardPending {
  status: "pending";
  reason: BoardPendingReason;
}

function boardPending(sides: readonly UndraftedSide[], draftStatus: DraftStatus, basis: Basis): BoardPending | null {
  if (!picksAreFinal(draftStatus)) return { status: "pending", reason: "draft" };
  if (sides.length === 0) return { status: "pending", reason: "all_drafted" };
  if (sides.some(({ evaluation }) => evaluation.status !== "scored")) {
    return { status: "pending", reason: basis === "projected" ? "no_games" : "unsettled" };
  }
  return null;
}

export type DraftIq = BoardPending | { status: "scored"; total: number; tier: DraftTier };

export function draftTier(total: number): DraftTier {
  if (total >= DRAFT_IQ.bottom.atLeast - TOLERANCE) return DRAFT_IQ.bottom.tier;
  return DRAFT_IQ.tiers.find(({ atMost }) => total <= atMost + TOLERANCE)?.tier ?? DRAFT_IQ.middle;
}

/** The points the league left on the board, and their tier: the fewer, the better it drafted. */
export function draftIq(sides: readonly UndraftedSide[], draftStatus: DraftStatus, basis: Basis): DraftIq {
  const pending = boardPending(sides, draftStatus, basis);
  if (pending) return pending;
  const total = sides.reduce((sum, { evaluation }) => sum + (evaluation.points ?? 0), 0);
  return { status: "scored", total, tier: draftTier(total) };
}

export type GotAway = BoardPending | { status: "scored"; sides: UndraftedSide[] };

/** The best-scoring undrafted side (every tied one). Empty when none has positive points: nothing got away. */
export function gotAway(sides: readonly UndraftedSide[], draftStatus: DraftStatus, basis: Basis): GotAway {
  const pending = boardPending(sides, draftStatus, basis);
  if (pending) return pending;
  const points = ({ evaluation }: UndraftedSide) => evaluation.points ?? 0;
  const best = Math.max(...sides.map(points));
  return { status: "scored", sides: best > 0 ? sides.filter((side) => best - points(side) <= TOLERANCE) : [] };
}

export interface MostOnPace {
  /** Every manager tied for the most, in standings order. */
  managerIds: string[];
  correct: number;
  /** Picks counted: all of them projected, the settled ones final. Null when it differs between tied managers. */
  total: number | null;
}

/** The managers with the most picks on the right side of their line. Null before anything is scored. */
export function mostOnPace({ basis, rows, anyScored }: Standings): MostOnPace | null {
  if (!anyScored) return null;
  const correct = Math.max(...rows.map((row) => row.correctCalls));
  const leaders = rows.filter((row) => row.correctCalls === correct);
  const totals = new Set(leaders.map((row) => (basis === "projected" ? row.calls.length : row.scoredCalls)));
  return {
    managerIds: leaders.map((row) => row.managerId),
    correct,
    total: totals.size === 1 ? [...totals][0]! : null,
  };
}

export interface SideCount {
  correct: number;
  /** Drafted picks on this side: all of them projected, the settled ones final. */
  total: number;
}

/** How many of the league's Over and Under picks are on the right side of their line. A push isn't. */
export function onPaceBySide({ basis, rows }: Standings): Record<Side, SideCount> {
  const calls = rows
    .flatMap((row) => row.calls)
    .filter(({ evaluation }) => basis === "projected" || evaluation.status === "scored");
  const count = (side: Side): SideCount => {
    const picks = calls.filter(({ pick }) => pick.side === side);
    return { correct: picks.filter(({ evaluation }) => evaluation.correct).length, total: picks.length };
  };
  return { OVER: count("OVER"), UNDER: count("UNDER") };
}

/** Every manager's fade, in draft order so the rows don't move with the standings. */
export function leagueFades({ rows }: Pick<Standings, "rows">, managers: readonly Manager[]): ScoredFade[] {
  return [...managers]
    .sort((a, b) => a.seat - b.seat)
    .flatMap((manager) => rows.find((row) => row.managerId === manager.id)?.fades ?? []);
}
