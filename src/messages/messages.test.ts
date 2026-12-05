import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";

import en from "./en.json";
import ru from "./ru.json";
import uz from "./uz.json";

type Tree = { [key: string]: string | Tree };

function leaves(tree: Tree, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out.set(path, value);
    else for (const [k, v] of leaves(value, path)) out.set(k, v);
  }
  return out;
}

/** Names of the {placeholders} and <tags> a message uses (plural branches included). */
function argumentsOf(message: string): string[] {
  const names = new Set<string>();
  for (const m of message.matchAll(/\{\s*(\w+)\s*(?:,|\})/g)) names.add(m[1]!);
  for (const m of message.matchAll(/<(\w+)>/g)) names.add(`<${m[1]}>`);
  return [...names].sort();
}

const LOCALES = { uz, ru, en } as Record<"uz" | "ru" | "en", Tree>;
const reference = leaves(uz as Tree);

describe("messages", () => {
  for (const [locale, messages] of Object.entries(LOCALES) as ["uz" | "ru" | "en", Tree][]) {
    const own = leaves(messages);

    it(`${locale}: has exactly the same keys as uz`, () => {
      expect([...own.keys()].sort()).toEqual([...reference.keys()].sort());
    });

    it(`${locale}: uses the same placeholders as uz`, () => {
      for (const [key, text] of reference) {
        expect([key, argumentsOf(own.get(key) ?? "")]).toEqual([key, argumentsOf(text)]);
      }
    });

    it(`${locale}: every message formats without errors`, () => {
      const errors: string[] = [];
      const t = createTranslator({
        locale,
        messages,
        onError: (error) => errors.push(error.message),
      });
      const values: Record<string, string | number | ((chunks: unknown) => string)> = {
        count: 3,
        max: 10,
        min: 4,
        year: 2026,
        name: "Ali",
        title: "T",
        q: "q",
        text: "x",
        email: "a@b.c",
        percent: 50,
        mastered: 1,
        total: 2,
        done: 1,
        goal: 20,
        round: 2,
        date: "May 2026",
        position: 2,
        number: 1,
        skipped: 1,
        legend: "L",
        label: "L",
        language: "UZ",
        initials: "AV",
        device: "D",
        time: "now",
        members: 2,
        sets: 5,
        active: 3,
        streak: 2,
        weeks: 4,
        start: "ab",
        minutes: 1,
        word: "opportunity",
        current: 1,
        seconds: 5,
        reason: "r",
        code: "c",
        username: "u",
        user: "u@example.com",
        b: (c) => String(c),
        link: (c) => String(c),
        brand: (c) => String(c),
        accent: (c) => String(c),
        a: (c) => String(c),
        terms: (c) => String(c),
        privacy: (c) => String(c),
      };
      for (const key of reference.keys()) {
        const text = t.rich(key as never, values as never);
        expect(text).toBeTruthy();
      }
      expect(errors).toEqual([]);
    });
  }
});
