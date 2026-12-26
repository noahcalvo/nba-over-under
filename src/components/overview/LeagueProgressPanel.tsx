"use client";

import { CircleAlert } from "lucide-react";
import { Suspense, use, useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { formatSigned } from "@/lib/format";
import { managerLabel } from "@/lib/league/managers";
import type { LineStyle } from "@/lib/league-progress/line-styles";
import type { ProgressStatus } from "@/lib/league-progress/progress";
import { rankByTotal } from "@/lib/league-progress/ranking";
import type { LeagueProgressRead } from "@/lib/league-progress/types";
import type { Manager } from "@/lib/types";
import { LeagueProgressChart } from "./LeagueProgressChart";
import { LineSwatch, ManagerMark } from "./ManagerLine";

const SECTION_CLASS = "flex h-full min-w-0 flex-col rounded-xl border border-ink-700 bg-ink-850/90 p-5 sm:p-6";

type Range = "recent" | "season";

const SUBTITLES: Record<Range, string> = {
  recent: "Projected points at the end of each day",
  season: "Projected points week by week",
};

const EMPTY_MESSAGES: Record<Exclude<ProgressStatus, "ready">, string> = {
  draft: "The chart starts once the draft's picks are final.",
  no_games: "The chart starts once every drafted team has played.",
  no_history: "Game history hasn't loaded yet. It arrives with the next records refresh.",
};

interface Props {
  /** Never rejects: `readLeagueProgress` reports a failed read as null. */
  progress: Promise<LeagueProgressRead | null>;
  managers: Manager[];
  selectedId: string;
}

/** The panel shell streams: the heading shows at once and the chart arrives with the stored results. */
export function LeagueProgressPanel(props: Props) {
  return (
    <Suspense fallback={<Skeleton />}>
      <LeagueProgressSection {...props} />
    </Suspense>
  );
}

function Heading() {
  return (
    <h2 id="league-progress-heading" className="font-title text-3xl font-bold text-accent">
      Season progress
    </h2>
  );
}

function Skeleton() {
  return (
    <section aria-busy="true" aria-labelledby="league-progress-heading" className={SECTION_CLASS}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Heading />
          <p className="mt-1 text-fog-400">Loading game history…</p>
        </div>
        <div className="h-10 w-48 animate-pulse rounded-lg bg-ink-800" />
      </div>
      <div className="mt-4 min-h-[280px] w-full flex-1 animate-pulse rounded-lg bg-ink-900/60" />
    </section>
  );
}

function LeagueProgressSection({ progress: progressPromise, managers, selectedId }: Props) {
  const read = use(progressPromise);
  const progress = read?.progress ?? null;
  const lines = read?.lines ?? {};
  const [range, setRange] = useState<Range>("recent");
  const ready = progress?.status === "ready";
  const points = progress ? (range === "recent" ? progress.daily : progress.weekly) : [];

  return (
    <section aria-labelledby="league-progress-heading" className={SECTION_CLASS}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Heading />
          {ready && <p className="mt-1 text-fog-300">{SUBTITLES[range]}</p>}
        </div>
        {ready && (
          <SegmentedControl
            ariaLabel="Chart range"
            value={range}
            onChange={setRange}
            options={[
              { value: "recent", label: "Last 2 weeks" },
              { value: "season", label: "Full season" },
            ]}
          />
        )}
      </div>

      {progress === null ? (
        <div role="status" className="mt-6 flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-ink-700 bg-ink-900/60 px-4 py-12 text-center">
          <CircleAlert aria-hidden className="size-6 text-fog-400" />
          <p className="font-semibold text-fog-50">Game history unavailable</p>
          <p className="text-sm text-fog-400">The standings above still use the stored records.</p>
        </div>
      ) : progress.status !== "ready" ? (
        <p className="mt-6 py-12 text-center text-fog-300">{EMPTY_MESSAGES[progress.status]}</p>
      ) : (
        <>
          <LeagueProgressChart key={range} points={points} managers={managers} lines={lines} selectedId={selectedId} />
          <Legend totals={points.at(-1)!.totals} managers={managers} lines={lines} selectedId={selectedId} />
          {progress.behind && (
            <p className="mt-3 text-sm text-fog-400">
              Some game results haven&apos;t loaded yet, so recent days may be missing. The latest point still matches the
              standings.
            </p>
          )}
        </>
      )}
    </section>
  );
}

function Legend({
  totals,
  managers,
  lines,
  selectedId,
}: {
  totals: Readonly<Record<string, number>>;
  managers: Manager[];
  lines: Readonly<Record<string, LineStyle>>;
  selectedId: string;
}) {
  return (
    <ul className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-fog-50">
      {rankByTotal(managers, totals).map(({ manager, total }) => (
        <li
          key={manager.id}
          className={`flex max-w-full min-w-0 items-center gap-2 ${manager.id === selectedId ? "font-semibold" : ""}`}
        >
          <LineSwatch line={lines[manager.id]!} />
          <ManagerMark manager={manager} line={lines[manager.id]!} size={20} />
          <span className="max-w-48 truncate">{managerLabel(manager)}</span>
          <span className="tabular-nums">{formatSigned(total)}</span>
        </li>
      ))}
    </ul>
  );
}
