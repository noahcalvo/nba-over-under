import { describe, expect, it } from "vitest";
import { bootScript, teamFromCookie } from "./boot";

/** Runs the script against a fake `document`; returns the attributes it set on `<html>`. */
function run(cookie: string | (() => string), script = bootScript(["MIN"])): Record<string, string> {
  const attributes: Record<string, string> = {};
  const document = {
    get cookie() {
      return typeof cookie === "string" ? cookie : cookie();
    },
    documentElement: {
      setAttribute(name: string, value: string) {
        attributes[name] = value;
      },
    },
  };
  new Function("document", script)(document);
  return attributes;
}

describe("bootScript", () => {
  it.each(["courtline_team=MIN", "other=1; courtline_team=MIN", "courtline_team=MIN; other=1"])(
    "marks the page for %s",
    (cookie) => {
      expect(run(cookie)).toEqual({ "data-team": "MIN" });
    },
  );

  it.each([
    ["courtline_visitor_team=MIN", "MIN"],
    ["courtline_visitor_team=BOS; courtline_team=MIN", "MIN"],
    ["courtline_team=XXX; courtline_visitor_team=MIN", "MIN"],
  ])("falls back to the visitor's team: %s", (cookie, team) => {
    expect(run(cookie, bootScript(["MIN", "BOS"]))).toEqual({ "data-team": team });
  });

  it.each([
    "courtline_team=XXX",
    "courtline_team=min",
    "courtline_team=%3Cscript%3E",
    "courtline_team=none",
    "courtline_team=",
    "courtline_team=MINX",
    "xcourtline_team=MIN",
    "",
  ])("sets nothing for %j", (cookie) => {
    expect(run(cookie)).toEqual({});
  });

  it("sets nothing, and doesn't throw, when cookies are blocked", () => {
    expect(
      run(() => {
        throw new Error("SecurityError");
      }),
    ).toEqual({});
  });

  it("can't end its own script element", () => {
    const script = bootScript(["MIN", "</script><script>alert(1)</script>"]);
    expect(script).not.toContain("<");
    expect(run("courtline_team=MIN", script)).toEqual({ "data-team": "MIN" });
  });
});

// The browser's sync reads the cookie with the same function the script embeds.
describe("teamFromCookie", () => {
  const read = (cookie: string) => teamFromCookie(cookie, "courtline_team=", ["MIN", "BOS"]);

  it("reads a known id", () => {
    expect(read("other=1; courtline_team=BOS")).toBe("BOS");
  });

  it("lets the first match win, known or not", () => {
    expect(read("courtline_team=MIN; courtline_team=BOS")).toBe("MIN");
    expect(read("courtline_team=XXX; courtline_team=BOS")).toBeNull();
  });

  it("reads null without one", () => {
    expect(read("")).toBeNull();
    expect(read("courtline_team=NYK")).toBeNull();
  });
});
