import { describe, expect, it } from "vitest";
import { getNaqiStyle } from "../severity-styles";
import type { NaqiCategory } from "../types";

const ALL_CATEGORIES: NaqiCategory[] = [
  "Good",
  "Satisfactory",
  "Moderate",
  "Poor",
  "Very Poor",
  "Severe",
];

describe("severity-styles", () => {
  it("provides style tokens for every CPCB NAQI category", () => {
    for (const category of ALL_CATEGORIES) {
      const style = getNaqiStyle(category);
      expect(style.badgeClass).toBeTruthy();
      expect(style.barClass).toBeTruthy();
      expect(style.surfaceClass).toBeTruthy();
      expect(style.rangeLabel).toBeTruthy();
    }
  });
});

