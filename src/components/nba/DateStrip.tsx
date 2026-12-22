import Link from "next/link";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import { formatGameDayShort } from "@/lib/format";
import { scheduleHref, type ScheduleParams } from "@/lib/nba-schedule/params";
import { isScheduleDay, nextScheduleDay, previousScheduleDay } from "@/lib/nba-schedule/game-day";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const ARROW = "flex size-9 shrink-0 items-center justify-center rounded-lg border border-ink-700 bg-ink-900";
const DAY = "flex flex-col items-center rounded-lg border px-2 py-1.5 text-xs leading-tight sm:px-3.5 sm:text-sm";

/**
 * Previous / next day arrows, the days around the selected one and a Today link. Every link keeps the other parameters.
 * Only days of the season are links (the rest are plain text), and they are `nofollow`: a crawler would otherwise walk
 * the calendar one page at a time.
 */
export function DateStrip({ params, strip, today }: { params: ScheduleParams; strip: string[]; today: string }) {
  return (
    <nav aria-label="Game day" className="flex flex-wrap items-center gap-2">
      <div className="flex w-full min-w-0 items-center gap-1.5 sm:w-auto">
        <Arrow params={params} day={previousScheduleDay(params.day)} label="Previous day" icon={ChevronLeft} />
        <ul className="flex min-w-0 flex-1 gap-1.5 sm:flex-none">
          {strip.map((day) => (
            <li key={day} className="min-w-0 flex-1 sm:flex-none">
              <Day params={params} day={day} />
            </li>
          ))}
        </ul>
        <Arrow params={params} day={nextScheduleDay(params.day)} label="Next day" icon={ChevronRight} />
      </div>
      {params.day !== today && (
        <Link
          href={scheduleHref(params, { day: null })}
          rel="nofollow"
          className={`rounded-lg border border-ink-700 bg-ink-900 px-3.5 py-2 text-sm font-semibold text-fog-300 hover:text-fog-50 ${FOCUS}`}
        >
          Today
        </Link>
      )}
    </nav>
  );
}

function Arrow({ params, day, label, icon: Icon }: { params: ScheduleParams; day: string | null; label: string; icon: LucideIcon }) {
  if (!day) {
    return (
      <span aria-hidden className={`${ARROW} text-fog-300 opacity-40`}>
        <Icon className="size-4" />
      </span>
    );
  }
  return (
    <Link
      href={scheduleHref(params, { day })}
      rel="nofollow"
      aria-label={label}
      className={`${ARROW} text-fog-300 hover:text-fog-50 ${FOCUS}`}
    >
      <Icon className="size-4" aria-hidden />
    </Link>
  );
}

function Day({ params, day }: { params: ScheduleParams; day: string }) {
  const [weekday, date] = formatGameDayShort(day).split(", ");
  const selected = day === params.day;
  const current = selected ? "date" : undefined;
  const text = (
    <>
      <span className="font-semibold">{weekday}</span>
      <span className="whitespace-nowrap">{date}</span>
    </>
  );
  const tone = selected ? "border-accent bg-accent text-accent-ink" : "border-ink-700 bg-ink-900 text-fog-300";
  if (!isScheduleDay(day)) {
    return (
      <span aria-current={current} className={`${DAY} ${tone} ${selected ? "" : "opacity-40"}`}>
        {text}
      </span>
    );
  }
  return (
    <Link
      href={scheduleHref(params, { day })}
      rel="nofollow"
      aria-current={current}
      className={`${DAY} ${tone} ${selected ? "" : "hover:text-fog-50"} ${FOCUS}`}
    >
      {text}
    </Link>
  );
}
