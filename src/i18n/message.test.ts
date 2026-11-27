import { describe, expect, it } from "vitest";

import { msg, parseMsg, translateMessage, type LooseTranslator } from "./message";

const messages: Record<string, string> = {
  "validation.min": "At least {min} characters",
  "errors.generic": "Something went wrong",
};
const t = Object.assign(
  (key: string, values?: Record<string, string | number>) =>
    (messages[key] ?? key).replace(/\{(\w+)\}/g, (_, k: string) => String(values?.[k] ?? "")),
  { has: (key: string) => key in messages },
) as LooseTranslator;

describe("message references", () => {
  it("round-trips keys and values", () => {
    expect(parseMsg(msg("validation.min", { min: 8 }))).toEqual({
      key: "validation.min",
      values: { min: 8 },
    });
    expect(parseMsg("errors.generic")).toEqual({ key: "errors.generic" });
  });

  it("translates known keys and leaves other text alone", () => {
    expect(translateMessage(t, msg("validation.min", { min: 8 }))).toBe("At least 8 characters");
    expect(translateMessage(t, "errors.generic")).toBe("Something went wrong");
    expect(translateMessage(t, "Plain text")).toBe("Plain text");
  });
});
