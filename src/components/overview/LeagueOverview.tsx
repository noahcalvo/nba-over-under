"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/shell/PageHeader";
import { canRefreshRecords } from "@/lib/league/permissions";
import { findManager } from "@/lib/league/managers";
import { indexTeams } from "@/lib/lines";
import type { LeagueProgressRead } from "@/lib/league-progress/types";
import type { Basis } from "@/lib/scoring";
import { closestCalls, computeStandings } from "@/lib/standings";
import type { RecordStatus } from "@/lib/records/types";
import type { League, Team } from "@/lib/types";
import { ClosestCalls } from "./ClosestCalls";
import { FadesPanel } from "./FadesPanel";
import { LeagueProgressPanel } from "./LeagueProgressPanel";
import { LeagueSummary } from "./LeagueSummary";
import { PicksPanel } from "./PicksPanel";
import { RecordsStatus } from "./RecordsStatus";
import { SeasonAwardsPanel } from "./SeasonAwardsPanel";
import { StandingsPanel } from "./StandingsPanel";

export function LeagueOverview({
  league,
  teams,
  viewerId,
  records,
  initialBasis,
  highlightPick,
  progress,
}: {
  league: League;
  teams: Team[];
  viewerId: string | null;
  records: RecordStatus | null;
  /** The scoring basis it opens on. Default: final once the final standings are complete, else projected. */
  initialBasis?: Basis;
  /** A pick to name for a guided tour (its row and team link). */
  highlightPick?: number;
  /** The season-progress chart's points; no panel without it (the guided demo's games have no dates). */
  progress?: Promise<LeagueProgressRead | null>;
}) {
  const teamsById = useMemo(() => indexTeams(teams), [teams]);
  const projected = useMemo(() => computeStandings(league, teamsById, "projected"), [league, teamsById]);
  const final = useMemo(() => computeStandings(league, teamsById, "final"), [league, teamsById]);

  const [selectedId, setSelectedId] = useState(viewerId ?? league.managers[0].id);
  // A finished season opens on its final results, so its awards and standings are the settled ones.
  const [basis, setBasis] = useState<Basis>(() => initialBasis ?? (final.complete ? "final" : "projected"));
  const standings = basis === "final" && final.anyScored ? final : projected;
  const row = standings.rows.find((candidate) => candidate.managerId === selectedId) ?? standings.rows[0];
  const manager = findManager(league.managers, row.managerId)!;
  const summary = <LeagueSummary league={league} teams={teams} standings={standings} columns={progress ? 4 : 2} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={league.name}
        subtitle={`${league.seasonLabel} • League overview`}
        tag={league.isDemo ? "Demo data" : undefined}
      />
      {records && (
        <RecordsStatus leagueId={league.id} status={records} canRefresh={canRefreshRecords(league, viewerId)} />
      )}
      {/* On wide screens the chart sits under the picks and grows to the side column's height; below that it comes last.
          Without a chart the league tiles take its place. */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] xl:grid-rows-[auto_1fr]">
        <PicksPanel
          leagueId={league.id}
          managers={league.managers}
          manager={manager}
          viewerId={viewerId}
          row={row}
          onSelectManager={setSelectedId}
          basis={standings.basis}
          onBasisChange={setBasis}
          finalAvailable={final.anyScored}
          draftComplete={league.draft.status === "complete"}
          highlightPick={highlightPick}
        />
        <div className="flex min-w-0 flex-col gap-6 xl:row-span-2">
          <StandingsPanel
            standings={standings}
            managers={league.managers}
            selectedId={row.managerId}
            viewerId={viewerId}
            onSelect={setSelectedId}
          />
          <SeasonAwardsPanel awards={standings.awards} managers={league.managers} viewerId={viewerId} />
          <FadesPanel standings={standings} managers={league.managers} viewerId={viewerId} />
        </div>
        <div className="min-w-0 xl:col-start-1 xl:row-start-2">
          {progress ? <LeagueProgressPanel progress={progress} managers={league.managers} /> : summary}
        </div>
      </div>
      {progress && summary}
      {standings.basis === "projected" && <ClosestCalls calls={closestCalls(row)} />}
    </div>
  );
}
