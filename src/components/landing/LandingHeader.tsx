import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/shell/Logo";
import { buttonClasses } from "@/components/ui/Button";
import { DEMO_LEAGUE_ID } from "@/data/demo-league";
import { LANDING_WIDTH } from "./layout";

/** The landing page's top row. Without the account it is what shows while the account is read. */
export function LandingHeader({ account }: { account?: ReactNode }) {
  return (
    <header className={`flex h-15 items-center justify-between gap-3 sm:h-19 ${LANDING_WIDTH}`}>
      <Logo responsive />
      {account && (
        <div className="flex items-center gap-2">
          {account}
          <Link href={`/l/${DEMO_LEAGUE_ID}/draft`} className={`${buttonClasses()} shrink-0`}>
            <span className="sm:hidden">Demo</span>
            <span className="hidden sm:inline">Try the demo</span>
          </Link>
        </div>
      )}
    </header>
  );
}
