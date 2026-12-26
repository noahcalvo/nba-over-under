import { ArrowRight, Crosshair } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Panel } from "@/components/ui/Panel";
import { SidePill } from "@/components/ui/SidePill";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { TeamLink } from "@/components/ui/TeamLink";
import { fadeStatus } from "@/lib/fade-status";
import { formatNumber } from "@/lib/format";
import { findManager, managerLabel } from "@/lib/league/managers";
import { leagueFades } from "@/lib/league-summary";
import type { Standings } from "@/lib/standings";
import { tourTarget } from "@/lib/tour/targets";
import type { Manager } from "@/lib/types";

/** Every manager's fade, whichever manager is selected. */
export function FadesPanel({
  standings,
  managers,
  viewerId,
}: {
  standings: Standings;
  managers: Manager[];
  viewerId: string | null;
}) {
  const fades = leagueFades(standings, managers);
  return (
    <Panel title="League fades" icon={<Crosshair aria-hidden className="size-5 text-fog-300" />}>
      {fades.length === 0 ? (
        <p className="px-4 py-5 text-sm text-fog-400 sm:px-5">No fades yet.</p>
      ) : (
        <ul className="divide-y divide-ink-700">
          {fades.map(({ fade, target, evaluation }) => {
            const from = findManager(managers, fade.managerId)!;
            const to = findManager(managers, target.pick.managerId)!;
            const status = fadeStatus(evaluation);
            const mine = from.id === viewerId;
            return (
              <li key={fade.id} {...(mine ? tourTarget("my-fade") : {})} className="flex flex-col gap-2 px-4 py-3 sm:px-5">
                <p className="flex min-w-0 items-center gap-1.5 text-sm text-fog-300">
                  <span className="truncate font-semibold text-fog-50">{managerLabel(from)}</span>
                  {mine && <Badge tone="accent">You</Badge>}
                  <ArrowRight role="img" aria-label="fading" className="size-3.5 shrink-0" />
                  <span className="truncate">{managerLabel(to)}</span>
                </p>
                <div className="flex items-center gap-3">
                  <TeamLink teamId={target.team.id} decorative>
                    <TeamLogo team={target.team} size={32} />
                  </TeamLink>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      <TeamLink teamId={target.team.id}>{target.team.name}</TeamLink>
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs">
                      <SidePill side={target.pick.side} size="sm" />
                      <span className="tabular-nums">{formatNumber(target.team.line)}</span>
                    </p>
                  </div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
