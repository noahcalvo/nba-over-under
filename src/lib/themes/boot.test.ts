import { describe, expect, it } from "vitest";
import { bootScript } from "./boot";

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
