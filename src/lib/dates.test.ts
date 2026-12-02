import { describe, expect, it } from "vitest";

import {
  dayStartInstant,
  formatDay,
  formatRelative,
  formatRelativeUz,
  getRecencyBucket,
  groupByRecency,
  shortMonth,
  weekdayShort,
  weekdayShortByIndex,
} from "./dates";

// Wednesday 2026-10-21, 10:00 in Tashkent (UTC+5)
const now = new Date("2026-10-21T05:00:00Z");

describe("getRecencyBucket", () => {
  it("treats the same local day as today", () => {
    expect(getRecencyBucket(new Date("2026-10-20T19:30:00Z"), now)).toBe("today"); // 00:30 local
  });

  it("uses the local time zone at day boundaries", () => {
    expect(getRecencyBucket(new Date("2026-10-20T18:30:00Z"), now)).toBe("thisWeek"); // 23:30 Tue local
  });

  it("puts Monday in this week and Sunday before it in earlier", () => {
    expect(getRecencyBucket(new Date("2026-10-19T07:00:00Z"), now)).toBe("thisWeek");
    expect(getRecencyBucket(new Date("2026-10-18T07:00:00Z"), now)).toBe("earlier");
  });

  it("on Monday, yesterday is already earlier", () => {
    const monday = new Date("2026-10-19T05:00:00Z");
    expect(getRecencyBucket(new Date("2026-10-18T10:00:00Z"), monday)).toBe("earlier");
  });

  it("treats future dates as today", () => {
    expect(getRecencyBucket(new Date("2026-10-22T05:00:00Z"), now)).toBe("today");
  });
});

describe("groupByRecency", () => {
  it("groups in bucket order, keeps item order, and drops empty groups", () => {
    const items = [
      { id: "a", at: new Date("2026-10-21T04:00:00Z") },
      { id: "b", at: new Date("2026-10-01T04:00:00Z") },
      { id: "c", at: new Date("2026-10-21T03:00:00Z") },
    ];
    const groups = groupByRecency(items, (i) => i.at, now);
    expect(groups.map((g) => g.label)).toEqual(["Bugun", "Oldinroq"]);
    expect(groups[0]?.items.map((i) => i.id)).toEqual(["a", "c"]);
  });
});

describe("formatRelativeUz", () => {
  const now = new Date("2026-10-23T12:00:00+05:00");
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const MIN = 60_000;
  it("formats recent times", () => {
    expect(formatRelativeUz(ago(20_000), now)).toBe("hozirgina");
    expect(formatRelativeUz(ago(5 * MIN), now)).toBe("5 daqiqa oldin");
    expect(formatRelativeUz(ago(3 * 60 * MIN), now)).toBe("3 soat oldin");
  });
  it("uses calendar days in Tashkent for older times", () => {
    expect(formatRelativeUz(new Date("2026-10-22T09:00:00+05:00"), now)).toBe("kecha");
    expect(formatRelativeUz(new Date("2026-10-19T09:00:00+05:00"), now)).toBe("4 kun oldin");
    expect(formatRelativeUz(new Date("2026-10-01T09:00:00+05:00"), now)).toBe("1-oktabr");
  });
});

describe("locale-aware formatting", () => {
  it("formats days, weekdays and months per language", () => {
    expect(formatDay("2026-10-22", "uz")).toBe("22-oktabr");
    expect(formatDay("2026-10-22", "ru")).toBe("22 октября");
    expect(formatDay("2026-10-22", "en")).toBe("October 22");
    expect(weekdayShort("2026-10-19", "en")).toBe("Mon");
    expect(weekdayShortByIndex(0, "uz")).toBe("Du");
    expect(weekdayShortByIndex(6, "en")).toBe("Sun");
    expect(shortMonth("2026-10-22", "en")).toBe("Oct");
  });

  it("formats relative times per language", () => {
    const now = new Date("2026-10-23T12:00:00+05:00");
    const fiveMin = new Date(now.getTime() - 5 * 60_000);
    expect(formatRelative(fiveMin, "uz", now)).toBe("5 daqiqa oldin");
    expect(formatRelative(fiveMin, "ru", now)).toBe("5 минут назад");
    expect(formatRelative(fiveMin, "en", now)).toBe("5 minutes ago");
    expect(formatRelative(new Date("2026-10-22T09:00:00+05:00"), "en", now)).toBe("yesterday");
  });
});

describe("dayStartInstant", () => {
  it("returns local midnight of the app time zone", () => {
    expect(dayStartInstant("2026-03-10").toISOString()).toBe("2026-03-09T19:00:00.000Z");
  });
  it("handles UTC", () => {
    expect(dayStartInstant("2026-03-10", "UTC").toISOString()).toBe("2026-03-10T00:00:00.000Z");
  });
});
