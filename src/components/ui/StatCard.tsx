import type { ReactNode } from "react";

/** An icon, a label and one big value, or `children` in place of the value and its `sub` line. No icon: more room. */
export function StatCard({
  icon,
  label,
  value,
  sub,
  children,
}: {
  icon?: ReactNode;
  label: string;
  value?: ReactNode;
  sub?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-center gap-4 rounded-xl border border-ink-700 bg-ink-850/90 px-4 py-4 sm:px-5">
      {icon && (
        <span aria-hidden className="shrink-0 text-accent">
          {icon}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm text-fog-300">{label}</p>
        {children ?? (
          <>
            <p className="font-display text-2xl font-bold text-fog-50 sm:text-3xl">{value}</p>
            {sub && <p className="truncate text-xs text-fog-400">{sub}</p>}
          </>
        )}
      </div>
    </div>
  );
}
