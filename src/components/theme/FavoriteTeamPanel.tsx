"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { sendJson } from "@/components/access/send-json";
import { SignInLink } from "@/components/account/SignInLink";
import { BallIcon } from "@/components/icons/BallIcon";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { THEME } from "@/config/theme";
import type { PickerTeam } from "@/lib/themes/picker";
import { newerReading, type ThemeReading } from "@/lib/themes/sync";
import type { TeamId } from "@/lib/types";
import { TeamTrim } from "./TeamTrim";
import { acceptReading, dropVisitorTeam, endPreview, previewTeam, watchLeaving } from "./theme-client";

const PANEL_ID = "favorite-team";
const NO_TEAM_STORY = "The Courtline look, with no team theme.";
const SAVE_FAILED = "Couldn't save. Check your connection and try again.";

/** A tile's choice: a team, or null for "No team". */
type Choice = TeamId | null;

interface SaveError {
  message: string;
  signIn: boolean;
}

/**
 * The favorite team picker: a tile per team in its own colors, previewed on the whole page when chosen, and kept only
 * on Save. `team` and `seenAt` are the server's reading; the newer of it and the last save's answer counts as saved.
 */
export function FavoriteTeamPanel({ teams, team, seenAt }: { teams: PickerTeam[]; team: Choice; seenAt: number }) {
  const router = useRouter();
  const group = useId();
  /** The last save's answer. A page Next kept mounted still has the props from before it. */
  const [response, setResponse] = useState<ThemeReading | null>(null);
  /** The tile chosen and not saved; undefined follows what is saved. */
  const [choice, setChoice] = useState<Choice | undefined>(undefined);
  const [saving, setSaving] = useState<{ team: Choice } | null>(null);
  const [error, setError] = useState<SaveError | null>(null);
  const [savedNow, setSavedNow] = useState(false);

  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const inputs = useRef(new Map<Choice, HTMLInputElement>());
  const busy = useRef(false);
  const visible = useRef(true);
  const landed = useRef(false);

  const current = newerReading(response, { team, seenAt }).team;
  // A saved team with no theme yet shows as "No team", and stays stored.
  const saved = teams.some((entry) => entry.teamId === current) ? current : null;
  // A save that failed here may have reached the server: once a reading shows it did, there is no choice left to keep.
  if (!saving && choice !== undefined && choice === saved) {
    setChoice(undefined);
    setError(null);
  }
  const selected = saving ? saving.team : choice === undefined ? saved : choice;
  const dirty = selected !== saved;
  const story = teams.find((entry) => entry.teamId === selected)?.story ?? NO_TEAM_STORY;

  // Leaving (or Next hiding the page) drops an unsaved choice. A save still running carries on.
  useLayoutEffect(() => {
    visible.current = true;
    return () => {
      visible.current = false;
      endPreview();
      setChoice(undefined);
      setError(null);
      setSavedNow(false);
    };
  }, []);

  // Leaving the document doesn't unmount anything, and the back-forward cache can bring it back as it was.
  useEffect(
    () =>
      watchLeaving(() => {
        setChoice(undefined);
        setError(null);
      }),
    [],
  );

  // The panel streams in after a navigation to its hash has already looked for it.
  useEffect(() => {
    if (landed.current) return;
    landed.current = true;
    if (window.location.hash === `#${PANEL_ID}`) panel.current?.scrollIntoView();
  }, []);

  /** Scrolls a tile clear of the Save bar, which covers the bottom of the screen. */
  function reveal(input: HTMLInputElement) {
    input.style.scrollMarginBlock = `0.5rem ${(bar.current?.offsetHeight ?? 0) + 8}px`;
    input.scrollIntoView({ block: "nearest" });
  }

  // The bar appearing, or growing with an error, must not hide the chosen tile.
  useLayoutEffect(() => {
    const input = choice === undefined ? undefined : inputs.current.get(choice);
    if (input) reveal(input);
  }, [choice, error]);

  // Disabling the buttons while saving drops keyboard focus; after a failure it goes back to Save.
  useEffect(() => {
    if (error && document.activeElement === document.body) bar.current?.querySelector("button")?.focus();
  }, [error]);

  function choose(next: Choice) {
    if (busy.current) return;
    setError(null);
    setSavedNow(false);
    if (next === saved) {
      setChoice(undefined);
      endPreview();
      return;
    }
    setChoice(next);
    previewTeam(next);
  }

  /** The bar is about to go: keyboard focus moves to the tile that stays selected. */
  function focusTile(tile: Choice, byKeyboard: boolean) {
    const input = inputs.current.get(tile);
    input?.focus({ preventScroll: true });
    if (input && byKeyboard) input.scrollIntoView({ block: "nearest" });
  }

  function cancel(byKeyboard: boolean) {
    setChoice(undefined);
    setError(null);
    endPreview();
    focusTile(saved, byKeyboard);
  }

  async function save(byKeyboard: boolean) {
    if (busy.current) return;
    const next = selected;
    busy.current = true;
    setSaving({ team: next });
    setError(null);
    const result = await sendJson(
      "/api/account/favorite-team",
      "PUT",
      { teamId: next },
      { timeoutMs: THEME.saveTimeoutMs },
    );
    busy.current = false;
    setSaving(null);

    if (result.ok && typeof result.data.seenAt === "number") {
      const reading: ThemeReading = { team: result.data.favoriteTeam as Choice, seenAt: result.data.seenAt };
      // A saved choice, "No team" included, replaces the one made before signing in.
      dropVisitorTeam();
      acceptReading(reading);
      endPreview();
      setResponse(reading);
      setChoice(undefined);
      // Drops pages the router still holds from before the save.
      router.refresh();
      if (!visible.current) return;
      setSavedNow(true);
      const focused = document.activeElement;
      if (focused === document.body || bar.current?.contains(focused)) focusTile(next, byKeyboard);
      return;
    }

    // No answer of ours: the server may have saved it, so ask for a fresh reading.
    if (result.ok || !result.code) void refreshOnceReachable();
    // Gone elsewhere: the preview ended with the page, so there is nothing to keep or to say.
    if (!visible.current) return;
    setChoice(next);
    previewTeam(next);
    setError({
      message: !result.ok && result.code ? result.message : SAVE_FAILED,
      signIn: !result.ok && result.code === "sign_in_required",
    });
  }

  /**
   * Refreshes only after the server answers something: a refresh that can't reach it makes Next load the whole page
   * again, which offline loses the preview and the message.
   */
  async function refreshOnceReachable() {
    try {
      const response = await fetch("/api/auth/get-session", { signal: AbortSignal.timeout(THEME.saveTimeoutMs) });
      if (response.ok) router.refresh();
    } catch {
      // Still unreachable: the next page load reads the account.
    }
  }

  function tile(value: Choice, city: string | null, name: string) {
    const checked = value === selected;
    return (
      <label
        key={value ?? "none"}
        data-team={value ?? "none"}
        className="relative flex min-h-11 flex-col overflow-hidden rounded-lg border-2 border-ink-600 bg-ink-950 text-fog-50 has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-fog-50"
      >
        {/* Covers the tile, so the whole of it is tapped, focused and scrolled into view. */}
        <input
          ref={(input) => {
            if (!input) return;
            inputs.current.set(value, input);
            return () => {
              inputs.current.delete(value);
            };
          }}
          type="radio"
          name={group}
          value={value ?? "none"}
          checked={checked}
          onChange={() => choose(value)}
          onFocus={(event) => {
            if (event.target.matches(":focus-visible")) reveal(event.target);
          }}
          className="absolute inset-0 z-10 size-full cursor-pointer appearance-none outline-none"
        />
        {value ? (
          <TeamTrim placement="tile" />
        ) : (
          <span aria-hidden className="flex h-10 items-center justify-center text-accent">
            <BallIcon className="size-7" />
          </span>
        )}
        <span className="flex flex-1 items-center justify-between gap-2 border-t border-ink-700 bg-ink-850 px-3 py-2">
          <span className="min-w-0 leading-tight">
            {city && <span className="block text-xs text-fog-300">{city} </span>}
            <span className="block text-sm font-semibold wrap-break-word">{name}</span>
          </span>
          <span
            aria-hidden
            className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
              checked ? "border-accent bg-accent text-ink-950" : "border-fog-400"
            }`}
          >
            {checked && <Check className="size-3.5" strokeWidth={3.5} />}
          </span>
        </span>
      </label>
    );
  }

  return (
    <div ref={panel} id={PANEL_ID} className="scroll-mt-4">
      <Panel title="Favorite team">
        <fieldset aria-busy={saving !== null} className="p-4 sm:p-5">
          <legend className="sr-only">Favorite team</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {tile(null, null, "No team")}
            {teams.map((entry) => tile(entry.teamId, entry.city, entry.name))}
          </div>
        </fieldset>
        <p role="status" className="sr-only">
          {saving ? "Saving…" : dirty ? (error ? "" : story) : savedNow ? "Saved" : ""}
        </p>
        {dirty && (
          <div
            ref={bar}
            className="sticky bottom-0 z-20 flex flex-col gap-3 rounded-b-xl border-t border-ink-600 bg-ink-900 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5"
          >
            <p className="text-sm text-fog-300">{story}</p>
            {error && (
              <Alert>
                {error.message}
                {error.signIn && (
                  <>
                    {" "}
                    <SignInLink next="/account" className="font-semibold text-link underline">
                      Sign in
                    </SignInLink>
                  </>
                )}
              </Alert>
            )}
            <div className="flex gap-2">
              <Button onClick={(event) => save(event.detail === 0)} disabled={saving !== null}>
                {saving ? "Saving…" : "Save"}
              </Button>
              <Button variant="secondary" onClick={(event) => cancel(event.detail === 0)} disabled={saving !== null}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
