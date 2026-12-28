import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { teamMarkUrl } from "@/lib/nba-logo";

// Only MIN has a theme here, so another team stays an example of one without, however many themes there are.
vi.mock("@/lib/themes/themed-teams", () => ({ THEMED_TEAM_IDS: ["MIN"] }));

const MARK = teamMarkUrl(1610612750);

type Client = typeof import("./theme-client");

/** The little of the DOM the client touches. */
function fakeBrowser(protocol = "http:") {
  const attributes = new Map<string, string>();
  const links: { attributes: Map<string, string> }[] = [];
  const cookieWrites: string[] = [];
  const probes: { src: string; onerror: (() => void) | null }[] = [];
  const listeners = new Map<string, (event: unknown) => void>();
  // Cookies by name, as the browser keeps them.
  const jar = new Map<string, string>();
  let refused = false;
  const readJar = () => [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
  const store = (pair: string) => {
    const at = pair.indexOf("=");
    jar.set(pair.slice(0, at), pair.slice(at + 1));
  };
  const document = {
    documentElement: {
      getAttribute: (name: string) => attributes.get(name) ?? null,
      setAttribute: (name: string, value: string) => void attributes.set(name, value),
      removeAttribute: (name: string) => void attributes.delete(name),
    },
    get cookie() {
      return readJar();
    },
    set cookie(value: string) {
      cookieWrites.push(value);
      if (refused) return;
      const pair = value.split(";")[0];
      if (/Max-Age=0(;|$)/.test(value)) jar.delete(pair.slice(0, pair.indexOf("=")));
      else store(pair);
    },
    head: { appendChild: (link: (typeof links)[number]) => void links.push(link) },
    querySelector: () => links[0] ?? null,
    createElement: () => {
      const link = {
        attributes: new Map<string, string>(),
        setAttribute: (name: string, value: string) => void link.attributes.set(name, value),
        getAttribute: (name: string) => link.attributes.get(name) ?? null,
        remove: () => void links.splice(links.indexOf(link), 1),
      };
      return link;
    },
  };
  vi.stubGlobal("document", document);
  vi.stubGlobal("location", { protocol });
  // What the generated stylesheet gives `--team-mark` on an element marked with a team.
  let markOf = (team: string) => (team === "MIN" ? `url("${MARK}")` : "none");
  vi.stubGlobal("getComputedStyle", () => ({
    getPropertyValue: (name: string) => (name === "--team-mark" ? ` ${markOf(attributes.get("data-team") ?? "none")}` : ""),
  }));
  vi.stubGlobal("window", {
    addEventListener: (name: string, listener: (event: unknown) => void) => void listeners.set(name, listener),
    removeEventListener: (name: string) => void listeners.delete(name),
  });
  vi.stubGlobal(
    "Image",
    class {
      onerror: (() => void) | null = null;
      set src(value: string) {
        probes.push({ src: value, onerror: this.onerror });
      }
    },
  );
  return {
    team: () => attributes.get("data-team") ?? null,
    mark: () => attributes.get("data-mark") ?? null,
    dropAttributes: () => attributes.clear(),
    styleMarks: (next: (team: string) => string) => void (markOf = next),
    icons: () => links.map((link) => link.attributes.get("href")),
    cookie: readJar,
    /** Replaces every cookie, as other tabs and pages left them. */
    setCookie: (value: string) => {
      jar.clear();
      for (const pair of value.split("; ").filter(Boolean)) store(pair);
    },
    refuseCookies: () => void (refused = true),
    cookieWrites,
    probes,
    restoreFromBfcache: () => listeners.get("pageshow")?.({ persisted: true }),
    leave: () => listeners.get("pagehide")?.({ persisted: true }),
    listening: (name: string) => listeners.has(name),
  };
}

let browser: ReturnType<typeof fakeBrowser>;
let client: Client;
let adoptVisitorTeam: typeof import("./adopt-visitor").adoptVisitorTeam;

beforeEach(async () => {
  vi.resetModules();
  browser = fakeBrowser();
  client = await import("./theme-client");
  ({ adoptVisitorTeam } = await import("./adopt-visitor"));
});

afterEach(() => vi.unstubAllGlobals());

describe("acceptReading", () => {
  it("writes the cookie and shows the team, its icon and one mark probe, however often it runs", () => {
    client.acceptReading({ team: "MIN", seenAt: 1 });
    client.acceptReading({ team: "MIN", seenAt: 1 });
    client.acceptReading({ team: "MIN", seenAt: 2 });
    expect(browser.team()).toBe("MIN");
    expect(browser.cookie()).toBe("courtline_team=MIN");
    expect(browser.cookieWrites[0]).toBe("courtline_team=MIN; path=/; SameSite=Lax; Max-Age=31536000");
    expect(browser.icons()).toEqual([MARK]);
    expect(browser.probes.map((probe) => probe.src)).toEqual([MARK]);
  });

  it("marks the cookie Secure over HTTPS", () => {
    vi.stubGlobal("location", { protocol: "https:" });
    client.acceptReading({ team: "MIN", seenAt: 1 });
    expect(browser.cookieWrites[0]).toContain("; Secure");
  });

  it("goes back to the default look and deletes the cookie for no team", () => {
    client.acceptReading({ team: "MIN", seenAt: 1 });
    client.acceptReading({ team: null, seenAt: 2 });
    expect(browser.team()).toBeNull();
    expect(browser.icons()).toEqual([]);
    expect(browser.cookie()).toBe("");
  });

  it("ignores an older reading", () => {
    client.acceptReading({ team: null, seenAt: 5 });
    client.acceptReading({ team: "MIN", seenAt: 4 });
    expect(browser.team()).toBeNull();
    expect(browser.cookie()).toBe("");
  });

  // A hidden page's effect runs again with its old props, while another tab has moved the cookie on.
  it("writes nothing when a reading it already has runs again after another tab signed out", () => {
    client.acceptReading({ team: "MIN", seenAt: 1 });
    browser.setCookie("");
    client.acceptReading({ team: "MIN", seenAt: 1 });
    expect(browser.cookie()).toBe("");
  });

  it("writes nothing when a reading it already has runs again after another tab saved a team", () => {
    client.acceptReading({ team: "MIN", seenAt: 1 });
    browser.setCookie("courtline_team=BOS");
    client.acceptReading({ team: "MIN", seenAt: 1 });
    expect(browser.cookie()).toBe("courtline_team=BOS");
  });

  it("writes a later reading even for the same team, and a different team read at the same time", () => {
    client.acceptReading({ team: "MIN", seenAt: 1 });
    browser.setCookie("");
    client.acceptReading({ team: "MIN", seenAt: 2 });
    expect(browser.cookie()).toBe("courtline_team=MIN");
    client.acceptReading({ team: "BOS", seenAt: 2 });
    expect(browser.cookie()).toBe("courtline_team=BOS");
  });

  it("restores dropped attributes when the same reading runs again", () => {
    client.acceptReading({ team: "MIN", seenAt: 1 });
    browser.probes[0].onerror?.();
    browser.dropAttributes();
    client.acceptReading({ team: "MIN", seenAt: 1 });
    expect(browser.team()).toBe("MIN");
    expect(browser.mark()).toBe("failed");
  });

  it("keeps the default look for a team without a theme, but remembers it in the cookie", () => {
    client.acceptReading({ team: "BOS", seenAt: 1 });
    expect(browser.team()).toBeNull();
    expect(browser.icons()).toEqual([]);
    expect(browser.probes).toEqual([]);
    expect(browser.cookie()).toBe("courtline_team=BOS");
  });

  it("shows the ball and today's icon when the mark can't load", () => {
    client.acceptReading({ team: "MIN", seenAt: 1 });
    browser.probes[0].onerror?.();
    expect(browser.mark()).toBe("failed");
    expect(browser.icons()).toEqual([]);
    client.acceptReading({ team: null, seenAt: 2 });
    expect(browser.mark()).toBeNull();
  });
});

describe("the mark", () => {
  // The stylesheet already has each team's mark address; reading it keeps the team data out of the shell's script.
  it("is the one the stylesheet gives the team", () => {
    browser.styleMarks(() => 'url("https://cdn.example.test/mark.svg")');
    client.acceptReading({ team: "MIN", seenAt: 1 });
    expect(browser.icons()).toEqual(["https://cdn.example.test/mark.svg"]);
  });
});

describe("preview", () => {
  it("shows without touching the cookie, holds off readings, and ends on the newest", () => {
    client.acceptReading({ team: null, seenAt: 1 });
    const writes = browser.cookieWrites.length;
    client.previewTeam("MIN");
    expect(browser.team()).toBe("MIN");
    expect(browser.cookieWrites.length).toBe(writes);
    client.acceptReading({ team: null, seenAt: 2 });
    expect(browser.team()).toBe("MIN");
    client.endPreview();
    expect(browser.team()).toBeNull();
  });

  it("ends on the cookie's team when no reading has arrived yet", () => {
    browser.setCookie("courtline_team=MIN");
    client.previewTeam(null);
    client.endPreview();
    expect(browser.team()).toBe("MIN");
  });

  // After a save reported as failed, the server may turn out to have the previewed team.
  it("ends once a reading agrees with it, so later readings show", () => {
    client.acceptReading({ team: null, seenAt: 1 });
    client.previewTeam("MIN");
    client.acceptReading({ team: "MIN", seenAt: 2 });
    client.acceptReading({ team: null, seenAt: 3 });
    expect(browser.team()).toBeNull();
  });

  it("can preview no team", () => {
    client.acceptReading({ team: "MIN", seenAt: 1 });
    client.previewTeam(null);
    expect(browser.team()).toBeNull();
    expect(browser.cookie()).toBe("courtline_team=MIN");
    client.endPreview();
    expect(browser.team()).toBe("MIN");
  });
});

describe("a page restored from the back-forward cache", () => {
  it("takes the cookie over what it remembers, and its hidden pages can't bring the old team back", () => {
    client.watchRestores();
    client.acceptReading({ team: "MIN", seenAt: 1 });
    browser.setCookie("");
    browser.restoreFromBfcache();
    expect(browser.team()).toBeNull();
    client.acceptReading({ team: "MIN", seenAt: 1 });
    expect(browser.team()).toBeNull();
    expect(browser.cookie()).toBe("");
    client.acceptReading({ team: "MIN", seenAt: 50 });
    expect(browser.team()).toBe("MIN");
  });

  it("follows the cookie before any reading has arrived", () => {
    client.watchRestores();
    client.watchRestores();
    browser.setCookie("courtline_team=MIN");
    browser.restoreFromBfcache();
    expect(browser.team()).toBe("MIN");
  });
});

describe("forgetTeam", () => {
  it("clears the cookie, ends a preview and shows the default look at once", () => {
    client.acceptReading({ team: "MIN", seenAt: 1 });
    client.previewTeam("MIN");
    client.forgetTeam();
    expect(browser.cookie()).toBe("");
    expect(browser.team()).toBeNull();
    expect(browser.icons()).toEqual([]);
  });

  // A navigation that started before the sign-out can land after it, with a newer reading that is still signed in.
  it("ignores replays and late signed-in readings until the server reads signed out", () => {
    client.acceptReading({ team: "MIN", seenAt: 1 });
    client.forgetTeam();
    client.acceptReading({ team: "MIN", seenAt: 1 });
    client.acceptReading({ team: "MIN", seenAt: 50 });
    expect(browser.team()).toBeNull();
    expect(browser.cookie()).toBe("");
    client.acceptReading({ team: null, seenAt: 60 });
    client.acceptReading({ team: "MIN", seenAt: 70 });
    expect(browser.team()).toBe("MIN");
    expect(browser.cookie()).toBe("courtline_team=MIN");
  });

  it("isn't released by a hidden page replaying an older signed-out reading", () => {
    client.acceptReading({ team: null, seenAt: 1 });
    client.acceptReading({ team: "MIN", seenAt: 10 });
    client.forgetTeam();
    client.acceptReading({ team: null, seenAt: 1 });
    client.acceptReading({ team: "MIN", seenAt: 50 });
    expect(browser.team()).toBeNull();
  });

  it("is over once the page is restored from the back-forward cache", () => {
    client.watchRestores();
    client.acceptReading({ team: "MIN", seenAt: 1 });
    client.forgetTeam();
    browser.restoreFromBfcache();
    client.acceptReading({ team: "MIN", seenAt: 50 });
    expect(browser.team()).toBe("MIN");
  });
});

describe("watchLeaving", () => {
  it("drops a preview as the page is left, then tells the caller, until unsubscribed", () => {
    client.acceptReading({ team: null, seenAt: 1 });
    const onLeave = vi.fn();
    const stop = client.watchLeaving(onLeave);
    client.previewTeam("MIN");
    browser.leave();
    expect(browser.team()).toBeNull();
    expect(onLeave).toHaveBeenCalledTimes(1);
    stop();
    expect(browser.listening("pagehide")).toBe(false);
  });
});

describe("visitor team", () => {
  const VISITOR = "courtline_visitor_team=MIN";

  /** Stands in for the server's answer to the save. */
  function answer(status: number, body: unknown) {
    const fetch = vi.fn(async () => new Response(JSON.stringify(body), { status }));
    vi.stubGlobal("fetch", fetch);
    return fetch;
  }

  it("shows at once and is written for thirty days", () => {
    client.chooseVisitorTeam("MIN");
    expect(browser.team()).toBe("MIN");
    expect(browser.icons()).toEqual([MARK]);
    expect(client.getVisitorTeam()).toBe("MIN");
    expect(browser.cookieWrites).toEqual([`${VISITOR}; path=/; SameSite=Lax; Max-Age=2592000`]);
  });

  it("survives a signed-out reading", () => {
    client.chooseVisitorTeam("MIN");
    client.acceptReading({ team: null, seenAt: 1 });
    expect(browser.team()).toBe("MIN");
    expect(browser.cookie()).toBe(VISITOR);
  });

  it("loses to the account's team, which drops it", () => {
    client.chooseVisitorTeam("MIN");
    client.acceptReading({ team: "MIN", seenAt: 1 });
    expect(browser.team()).toBe("MIN");
    expect(browser.cookie()).toBe("courtline_team=MIN");
    expect(client.getVisitorTeam()).toBeNull();
  });

  // A hidden page running its effect again says nothing new about the account.
  it("isn't dropped by a replayed reading", () => {
    client.acceptReading({ team: "MIN", seenAt: 1 });
    client.chooseVisitorTeam("MIN");
    client.acceptReading({ team: "MIN", seenAt: 1 });
    expect(client.getVisitorTeam()).toBe("MIN");
  });

  it("is deleted on sign-out, and the default look stays", () => {
    client.chooseVisitorTeam("MIN");
    client.forgetTeam();
    expect(browser.cookie()).toBe("");
    expect(browser.team()).toBeNull();
    expect(client.getVisitorTeam()).toBeNull();
  });

  it("isn't shown while previewing no team", () => {
    client.chooseVisitorTeam("MIN");
    client.previewTeam(null);
    expect(browser.team()).toBeNull();
    client.endPreview();
    expect(browser.team()).toBe("MIN");
  });

  it("goes back to the default look for no team", () => {
    client.chooseVisitorTeam("MIN");
    client.chooseVisitorTeam(null);
    expect(browser.team()).toBeNull();
    expect(browser.cookie()).toBe("");
  });

  it("drops nothing when there is none", () => {
    client.dropVisitorTeam();
    expect(browser.cookieWrites).toEqual([]);
  });

  it("tells listeners after the page has changed, until they unsubscribe", () => {
    const seen: (string | null)[] = [];
    const stop = client.subscribeVisitorTeam(() => seen.push(browser.team()));
    client.chooseVisitorTeam("MIN");
    client.chooseVisitorTeam(null);
    stop();
    client.chooseVisitorTeam("MIN");
    expect(seen).toEqual(["MIN", null]);
  });

  it("tells listeners when the page is restored from the back-forward cache", () => {
    const listener = vi.fn();
    client.subscribeVisitorTeam(listener);
    client.watchRestores();
    browser.restoreFromBfcache();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("reads an unknown id as none", () => {
    browser.setCookie("courtline_visitor_team=XXX");
    expect(client.getVisitorTeam()).toBeNull();
  });

  it("holds the team for this page when cookies are refused", () => {
    browser.refuseCookies();
    client.chooseVisitorTeam("MIN");
    expect(browser.team()).toBe("MIN");
    expect(client.getVisitorTeam()).toBe("MIN");
    client.chooseVisitorTeam(null);
    expect(browser.team()).toBeNull();
    expect(client.getVisitorTeam()).toBeNull();
  });

  it("becomes the account's team on sign-in, saved once", async () => {
    const fetch = answer(200, { favoriteTeam: "MIN", seenAt: 5 });
    client.chooseVisitorTeam("MIN");
    client.acceptReading({ team: null, seenAt: 1 });
    const results = await Promise.all([adoptVisitorTeam(), adoptVisitorTeam()]);
    expect(results).toEqual([true, false]);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      "/api/account/favorite-team",
      expect.objectContaining({ method: "PUT", body: JSON.stringify({ teamId: "MIN" }) }),
    );
    expect(browser.team()).toBe("MIN");
    expect(browser.cookie()).toBe("courtline_team=MIN");
  });

  it("is kept when the save fails, and not tried again", async () => {
    const fetch = answer(401, { error: "sign_in_required", message: "Sign in." });
    client.chooseVisitorTeam("MIN");
    expect(await adoptVisitorTeam()).toBe(false);
    expect(await adoptVisitorTeam()).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(browser.team()).toBe("MIN");
    expect(browser.cookie()).toBe(VISITOR);
  });

  it("sends nothing without a visitor team", async () => {
    const fetch = answer(200, {});
    expect(await adoptVisitorTeam()).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });
});
