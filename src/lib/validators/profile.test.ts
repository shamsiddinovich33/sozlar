import { describe, expect, it } from "vitest";

import { dailyGoalSchema } from "@/lib/validators/profile";

describe("dailyGoalSchema", () => {
  it("accepts whole numbers from 1 to 500", () => {
    expect(dailyGoalSchema.safeParse({ dailyGoal: 1 }).success).toBe(true);
    expect(dailyGoalSchema.safeParse({ dailyGoal: 20 }).success).toBe(true);
    expect(dailyGoalSchema.safeParse({ dailyGoal: 500 }).success).toBe(true);
  });
  it("rejects out-of-range, fractional and non-numeric values", () => {
    for (const dailyGoal of [0, 501, 2.5, Number.NaN, "20", null]) {
      expect(dailyGoalSchema.safeParse({ dailyGoal }).success).toBe(false);
    }
  });
});
