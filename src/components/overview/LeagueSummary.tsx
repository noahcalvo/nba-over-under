import { ChartColumn, GraduationCap, Trophy } from "lucide-react";
import { BallIcon } from "@/components/icons/BallIcon";
import { SidePill } from "@/components/ui/SidePill";
import { StatCard } from "@/components/ui/StatCard";
import { TeamLink } from "@/components/ui/TeamLink";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { formatNumber, formatSigned } from "@/lib/format";
import { findManager, managerLabel } from "@/lib/league/managers";
import {
  draftIq,
  gotAway,
  mostOnPace,
  onPaceBySide,
  undraftedSides,
  type BoardPendingReason,
  type DraftIq,
  type GotAway,
  type MostOnPace,
  type SideCount,
} from "@/lib/league-summary";
import type { Standings } from "@/lib/standings";
import type { League, Manager, Side, Team } from "@/lib/types";

const NO_GAMES = "No games played yet";

const BOARD_PENDING: Record<BoardPendingReason, string> = {
  draft: "After the draft",
  all_drafted: "Every side was drafted",
  no_games: "Once every undrafted team has played",
  unsettled: "Once every undrafted team finishes",
};

/** Four tiles about the whole league: the same whichever manager is selected. */
export function LeagueSummary({
  league,
  teams,
  standings,
  columns,
}: {
  league: League;
  teams: Team[];
  standings: Standings;
  /** Tiles per row on wide screens. */
  columns: 2 | 4;
}) {
  const undrafted = undraftedSides(league.draft, teams, standings.basis);
  const { status } = league.draft;
  return (
    <section
      aria-label="League summary"
      className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${columns === 4 ? "xl:grid-cols-4" : ""}`}
    >
      <DraftIqCard iq={draftIq(undrafted, status, standings.basis)} />
      <MostOnPaceCard most={mostOnPace(standings)} projected={standings.basis === "projected"} managers={league.managers} />
      <BySideCard counts={onPaceBySide(standings)} standings={standings} />
      <GotAwayCard result={gotAway(undrafted, status, standings.basis)} />
    </section>
  );
}

function DraftIqCard({ iq }: { iq: DraftIq }) {
  const scored = iq.status === "scored";
  return (
    <StatCard
      icon={<GraduationCap className="size-8" />}
      label="League Draft IQ"
      value={scored ? `${iq.tier} tier` : "—"}
      sub={
        scored ? (
          <>
            <span className="block whitespace-normal">{formatSigned(iq.total)} pts left on the board</span>
            <span className="block whitespace-normal">Lower is better</span>
          </>
        ) : (
          <span className="whitespace-normal">{BOARD_PENDING[iq.reason]}</span>
        )
      }
    />
  );
}

function MostOnPaceCard({ most, projected, managers }: { most: MostOnPace | null; projected: boolean; managers: Manager[] }) {
  return (
    <StatCard
      icon={<Trophy className="size-8" />}
      label={projected ? "Most picks on pace" : "Most correct calls"}
      value={!most ? "—" : most.total === null ? most.correct : `${most.correct} / ${most.total}`}
      sub={<span className="whitespace-normal">{most ? leaderNames(most.managerIds, managers) : NO_GAMES}</span>}
    />
  );
}

/** "Ann", "Ann and Bo", "Ann, Bo and 2 more", or everyone. */
function leaderNames(ids: string[], managers: Manager[]): string {
  if (ids.length > 2 && ids.length === managers.length) return "Everyone is tied";
  const names = ids.map((id) => managerLabel(findManager(managers, id)!));
  if (names.length <= 2) return names.join(" and ");
  return `${names[0]}, ${names[1]} and ${names.length - 2} more`;
}

function BySideCard({ counts, standings }: { counts: Record<Side, SideCount>; standings: Standings }) {
  const projected = standings.basis === "projected";
  const label = projected ? "Picks on pace by side" : "Correct calls by side";
  if (!standings.anyScored) return <StatCard icon={<ChartColumn className="size-8" />} label={label} value="—" sub={NO_GAMES} />;
  // No icon: four tiles to a row leave the bars little room.
  return (
    <StatCard label={label}>
      <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2">
        <SideRow side="OVER" count={counts.OVER} />
        <SideRow side="UNDER" count={counts.UNDER} />
      </dl>
    </StatCard>
  );
}

function SideRow({ side, count }: { side: Side; count: SideCount }) {
  const share = count.total === 0 ? 0 : (count.correct / count.total) * 100;
  return (
    <div className="contents">
      <dt className="flex">
        <SidePill side={side} size="sm" className="w-full" />
      </dt>
      <dd aria-hidden className="h-2 overflow-hidden rounded-full bg-ink-700">
        <div className={`h-full rounded-full ${side === "OVER" ? "bg-over" : "bg-under"}`} style={{ width: `${share}%` }} />
      </dd>
      <dd className="text-right text-sm font-semibold tabular-nums text-fog-50">
        {count.correct} of {count.total}
      </dd>
    </div>
  );
}

function GotAwayCard({ result }: { result: GotAway }) {
  const label = "The one that got away";
  const icon = <BallIcon className="size-8" />;
  if (result.status === "pending") {
    return (
      <StatCard
        icon={icon}
        label={label}
        value="—"
        sub={<span className="whitespace-normal">{BOARD_PENDING[result.reason]}</span>}
      />
    );
  }
  const [best, ...tied] = result.sides;
  if (!best) return <StatCard icon={icon} label={label} value="Nothing" sub="No undrafted side is scoring" />;
  return (
    <StatCard
      icon={<TeamLogo team={best.team} size={44} />}
      label={label}
      value={<TeamLink teamId={best.team.id}>{best.team.name}</TeamLink>}
      sub={
        <>
          <span className="mt-0.5 flex items-center gap-2">
            <SidePill side={best.side} size="sm" />
            <span className="text-sm font-semibold tabular-nums text-fog-50">{formatNumber(best.team.line)}</span>
          </span>
          <span className="mt-1 block whitespace-normal">
            {formatSigned(best.evaluation.points ?? 0)} pts, undrafted
            {tied.length > 0 && ` (tied with ${tied.length} more)`}
          </span>
        </>
      }
    />
  );
}
