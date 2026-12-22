import { describe, expect, it } from "vitest";
import {
  dateStrip,
  daysBetween,
  espnDate,
  gameDayOf,
  isGameDay,
  isScheduleDay,
  nextScheduleDay,
  previousScheduleDay,
  scoreboardTtlSeconds,
  shiftGameDay,
  todayGameDay,
} from "@/lib/nba-schedule/game-day";

describe("gameDayOf", () => {
  it("uses the Central date of the tip-off", () => {
    expect(gameDayOf("2026-10-21T01:30Z")).toBe("2026-10-20"); // 8:30 PM CDT
    expect(gameDayOf("2026-10-20T04:59Z")).toBe("2026-10-19"); // 11:59 PM CDT
  });

  it("follows the clock change when daylight time ends", () => {
    expect(gameDayOf("2026-11-02T05:30Z")).toBe("2026-11-01"); // 11:30 PM CST
  });
});

describe("todayGameDay", () => {
  it("is the Central game day of the given instant", () => {
    expect(todayGameDay(new Date("2026-10-20T03:00Z"))).toBe("2026-10-19");
  });
});

describe("shiftGameDay", () => {
  it("moves forward across a month boundary", () => {
    expect(shiftGameDay("2026-10-31", 1)).toBe("2026-11-01");
  });

  it("moves backward across a month boundary", () => {
    expect(shiftGameDay("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("daysBetween", () => {
  it("counts days from the first to the second", () => {
    expect(daysBetween("2026-10-19", "2026-10-21")).toBe(2);
    expect(daysBetween("2026-10-21", "2026-10-19")).toBe(-2);
    expect(daysBetween("2026-10-21", "2026-10-21")).toBe(0);
  });
});

describe("isGameDay", () => {
  it("accepts real YYYY-MM-DD dates", () => {
    expect(isGameDay("2026-10-21")).toBe(true);
  });

  it("rejects anything else", () => {
    for (const bad of ["2026-02-30", "2026-10-1", "banana", "", null, 20261021, "2026-13-01", "2026-10-32", "2026-00-10", "2026-10-00"]) {
      expect(isGameDay(bad)).toBe(false);
    }
  });
});

describe("isScheduleDay", () => {
  it("accepts the season's year: September 1 through August 31", () => {
    expect(isScheduleDay("2026-09-01")).toBe(true);
    expect(isScheduleDay("2026-10-21")).toBe(true);
    expect(isScheduleDay("2027-08-31")).toBe(true);
  });

  it("rejects days of any other season", () => {
    expect(isScheduleDay("2026-08-31")).toBe(false);
    expect(isScheduleDay("2027-09-01")).toBe(false);
    expect(isScheduleDay("9999-12-31")).toBe(false);
    expect(isScheduleDay("0001-01-01")).toBe(false);
  });

  it("rejects what is not a real date", () => {
    expect(isScheduleDay("2027-02-30")).toBe(false);
    expect(isScheduleDay(undefined)).toBe(false);
  });
});

describe("previousScheduleDay and nextScheduleDay", () => {
  it("step one day inside the season", () => {
    expect(previousScheduleDay("2026-11-01")).toBe("2026-10-31");
    expect(nextScheduleDay("2026-10-31")).toBe("2026-11-01");
  });

  it("stop at the season's edges, so the links can't be followed forever", () => {
    expect(previousScheduleDay("2026-09-01")).toBeNull();
    expect(nextScheduleDay("2027-08-31")).toBeNull();
  });

  it("lead back to the season from a day outside it", () => {
    expect(nextScheduleDay("1999-01-01")).toBe("2026-09-01");
    expect(previousScheduleDay("1999-01-01")).toBeNull();
    expect(previousScheduleDay("2040-01-01")).toBe("2027-08-31");
    expect(nextScheduleDay("2040-01-01")).toBeNull();
  });
});

describe("espnDate", () => {
  it("drops the dashes for ESPN's scoreboard parameter", () => {
    expect(espnDate("2026-10-21")).toBe("20261021");
  });
});

describe("dateStrip", () => {
  it("puts the extra day before the given day when n is even", () => {
    expect(dateStrip("2026-10-21", 4)).toEqual(["2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22"]);
  });

  it("centres n days on the given day", () => {
    expect(dateStrip("2026-10-21", 5)).toEqual([
      "2026-10-19",
      "2026-10-20",
      "2026-10-21",
      "2026-10-22",
      "2026-10-23",
    ]);
  });
});

describe("scoreboardTtlSeconds", () => {
  it("is the short time for today and the days next to it", () => {
    expect(scoreboardTtlSeconds("2026-10-21", "2026-10-21")).toBe(60);
    expect(scoreboardTtlSeconds("2026-10-21", "2026-10-20")).toBe(60);
    expect(scoreboardTtlSeconds("2026-10-21", "2026-10-22")).toBe(60);
  });

  it("is the long time for any other day", () => {
    expect(scoreboardTtlSeconds("2026-10-21", "2026-10-19")).toBe(900);
    expect(scoreboardTtlSeconds("2026-10-21", "2026-10-23")).toBe(900);
  });
});
