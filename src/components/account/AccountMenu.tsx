"use client";

import { ChevronDown, LogIn } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { forgetTeam } from "@/components/theme/theme-client";
import { buttonClasses } from "@/components/ui/Button";
import type { Account } from "@/server/account";
import { authClient } from "./auth-client";
import { SignInLink } from "./SignInLink";

/** "tab" is the last cell of a shell's mobile bottom tab bar. */
export type AccountPlacement = "sidebar" | "header" | "tab";

/** The bottom tab bar's cell, matching the shells' tabs. */
const ACCOUNT_TAB_CLASS = "flex h-16 w-full flex-col items-center justify-center gap-0.5 text-xs";

const MENU_POSITION: Record<AccountPlacement, string> = {
  sidebar: "inset-x-0 bottom-full mb-2",
  header: "right-0 mt-2 w-64",
  tab: "bottom-full right-2 mb-2 w-64",
};

function initialsOf(name: string): string {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0]?.toUpperCase() ?? "");
  return letters.join("") || "?";
}

function AccountAvatar({ account, small = false }: { account: Account; small?: boolean }) {
  const size = small ? "size-5 text-[10px]" : "size-8 text-sm";
  const [broken, setBroken] = useState(false);
  if (account.image && !broken) {
    return (
      // Google serves the avatar from its own host and the default image loader would need it allow-listed; it is
      // already small, so it loads as-is.
      <Image
        src={account.image}
        alt=""
        width={32}
        height={32}
        unoptimized
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className={`${size} shrink-0 rounded-full object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`${size} inline-flex shrink-0 items-center justify-center rounded-full bg-seat-1 font-display font-bold text-white`}
    >
      {initialsOf(account.name)}
    </span>
  );
}

/**
 * The account control in the shells: a "Sign in" link when signed out, otherwise the avatar and name with a menu to
 * pick a favorite team or sign out. Signed in, it asks the session route once on mount: server renders read the session
 * without refreshing it, so this route-handler call is what renews the session and its cookie.
 */
export function AccountMenu({ account, placement }: { account: Account | null; placement: AccountPlacement }) {
  if (!account) return <SignInButton placement={placement} />;
  return <SignedInMenu account={account} placement={placement} />;
}

function SignInButton({ placement }: { placement: AccountPlacement }) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const next = search ? `${pathname}?${search}` : pathname;
  if (placement === "tab") {
    return (
      <SignInLink next={next} className={`${ACCOUNT_TAB_CLASS} text-fog-300`}>
        <LogIn aria-hidden className="size-5" />
        <span>Sign in</span>
      </SignInLink>
    );
  }
  return (
    <SignInLink
      next={next}
      className={`${buttonClasses("secondary", "md")} ${placement === "sidebar" ? "w-full" : "shrink-0"}`}
    >
      Sign in
    </SignInLink>
  );
}

function SignedInMenu({ account, placement }: { account: Account; placement: AccountPlacement }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const signOutButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    void authClient.getSession().catch(() => {});
  }, []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Disabling "Sign out" while it ran dropped the focus; give it back unless the user has moved on to something.
  useEffect(() => {
    if (signOutFailed && !signingOut && document.activeElement === document.body) signOutButton.current?.focus();
  }, [signOutFailed, signingOut]);

  async function signOut() {
    setSigningOut(true);
    setSignOutFailed(false);
    let failed: boolean;
    let answered = true;
    try {
      // A refused request comes back as `{ error }`; one that never got through rejects.
      failed = Boolean((await authClient.signOut()).error);
    } catch {
      failed = true;
      answered = false;
    }
    setSigningOut(false);
    if (failed) {
      setSignOutFailed(true);
      // The menu may have been closed while waiting; the alert is inside it.
      setOpen(true);
      // A refresh that can't reach the server makes Next load the whole page again, which offline loses the alert.
      if (answered) router.refresh();
      return;
    }
    forgetTeam();
    setOpen(false);
    // The reload drops every page Next kept hidden, with the account on it. A page with unsaved work can have it
    // cancelled, so the refresh comes first: this one then still shows signed out.
    router.refresh();
    window.location.reload();
  }

  const sidebar = placement === "sidebar";
  const menu = open && (
    <div
      className={`absolute z-40 rounded-lg border border-ink-600 bg-ink-900 p-2 shadow-xl ${MENU_POSITION[placement]}`}
    >
      <p className="truncate border-b border-ink-700 px-3 pb-2 pt-1 text-sm text-fog-300">{account.email}</p>
      <Link
        href="/account#favorite-team"
        onClick={() => {
          setOpen(false);
          // Already at that address (a second click on /account), the router doesn't scroll again.
          document.getElementById("favorite-team")?.scrollIntoView();
        }}
        className="mt-2 block rounded-md px-3 py-2 text-sm font-semibold hover:bg-ink-800"
      >
        Favorite team
      </Link>
      <button
        ref={signOutButton}
        type="button"
        onClick={signOut}
        disabled={signingOut}
        className="block w-full rounded-md px-3 py-2 text-left text-sm font-semibold hover:bg-ink-800 disabled:opacity-40"
      >
        Sign out
      </button>
      {signOutFailed && (
        <p role="alert" className="px-3 pb-1 pt-2 text-sm text-negative">
          Couldn&apos;t sign out. Try again.
        </p>
      )}
    </div>
  );
  if (placement === "tab") {
    // No positioned wrapper: the menu opens above the whole (fixed) tab bar, against its right edge.
    return (
      <div ref={root}>
        <button
          ref={trigger}
          type="button"
          aria-expanded={open}
          aria-haspopup="true"
          aria-label={`Account menu, ${account.name}`}
          onClick={() => setOpen((value) => !value)}
          className={`${ACCOUNT_TAB_CLASS} ${open ? "font-semibold text-accent" : "text-fog-300"}`}
        >
          <AccountAvatar account={account} small />
          <span>Account</span>
        </button>
        {menu}
      </div>
    );
  }
  return (
    <div ref={root} className={`relative min-w-0 ${sidebar ? "w-full" : "shrink-0"}`}>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={sidebar ? undefined : `Account menu, ${account.name}`}
        onClick={() => setOpen((value) => !value)}
        className={`flex min-w-0 items-center gap-2 rounded-lg border border-ink-700 bg-ink-850 text-left ${
          sidebar ? "w-full px-3 py-2" : "h-10 px-1.5 sm:px-2"
        }`}
      >
        <AccountAvatar account={account} />
        <span className={`min-w-0 flex-1 truncate text-sm font-semibold ${sidebar ? "" : "hidden sm:block sm:max-w-32"}`}>
          {account.name}
        </span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-fog-300" />
      </button>
      {menu}
    </div>
  );
}
