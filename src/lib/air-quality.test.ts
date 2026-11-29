import { describe, expect, it } from "vitest";
import {
  activities,
  sensitivities,
  advise,
  getDemoReading,
  getHistory,
  type Category,
} from "./air-quality";
describe("air quality decisions", () => {
  it("never invents missing readings", () => {
    const r = getDemoReading("Unknown");
    expect(r.aqi).toBeNull();
    expect(r.source).toBe("unavailable");
    expect(r.pollutants).toEqual([]);
  });
  it("keeps sample data labeled demo", () => {
    expect(getDemoReading("Bengaluru").source).toBe("demo");
  });
  it("uses the provider category instead of deriving it from a number", () => {
    const r = { ...getDemoReading("Chennai"), category: "Hazardous" as const };
    expect(advise(r, "Walking", "No particular concerns").level).toBe("caution");
  });
  it("considers respiratory sensitivity for moderate air", () => {
    const r = getDemoReading("Bengaluru");
    expect(advise(r, "Cycling", "Respiratory sensitivity").title).toBe(
      "Keep it light and take breaks",
    );
  });
  it("allows withholding sensitivity without assuming a condition", () => {
    expect(
      advise(getDemoReading("Bengaluru"), "Walking", "Prefer not to say").reason,
    ).not.toContain("Your respiratory sensitivity");
  });
  it("recommends indoor alternatives for unhealthy air", () => {
    expect(
      advise(getDemoReading("New Delhi"), "Outdoor exercise", "No particular concerns").title,
    ).toBe("Choose an indoor alternative");
  });
  it("explains why strenuous activity changes exposure", () => {
    expect(
      advise(getDemoReading("Bengaluru"), "Cycling", "No particular concerns").reason,
    ).toContain("strenuous activity");
  });
  it("does not infer a safe activity from unavailable data", () => {
    expect(advise(getDemoReading("Unknown"), "Walking", "No particular concerns").level).toBe(
      "unknown",
    );
  });
});

describe("category, activity and sensitivity coverage", () => {
  const categories: { category: Category; ordinary: string; sensitive: string }[] = [
    { category: "Good", ordinary: "good", sensitive: "good" },
    { category: "Moderate", ordinary: "good", sensitive: "caution" },
    { category: "Unhealthy for sensitive groups", ordinary: "caution", sensitive: "caution" },
    { category: "Unhealthy", ordinary: "caution", sensitive: "caution" },
    { category: "Very unhealthy", ordinary: "caution", sensitive: "caution" },
    { category: "Hazardous", ordinary: "caution", sensitive: "caution" },
  ];
  for (const row of categories)
    for (const activity of activities)
      for (const sensitivity of sensitivities) {
        it(`${row.category}: ${activity}, ${sensitivity}`, () => {
          const reading = { ...getDemoReading("Chennai"), category: row.category };
          const expected =
            activity === "Indoor activities"
              ? "good"
              : sensitivity === "Respiratory sensitivity"
                ? row.sensitive
                : row.ordinary;
          expect(advise(reading, activity, sensitivity).level).toBe(expected);
        });
      }
  it("does not use stale values when provenance is unavailable", () => {
    expect(
      advise(
        { ...getDemoReading("Chennai"), source: "unavailable" },
        "Walking",
        "No particular concerns",
      ).level,
    ).toBe("unknown");
  });
  it.each([NaN, Infinity, -1])("rejects unusable AQI %s", (aqi) => {
    expect(
      advise({ ...getDemoReading("Chennai"), aqi }, "Walking", "No particular concerns").level,
    ).toBe("unknown");
  });
  it("does not assess activity without a category", () => {
    expect(
      advise(
        { ...getDemoReading("Chennai"), category: null },
        "Indoor activities",
        "No particular concerns",
      ).level,
    ).toBe("unknown");
  });
  it("does not infer particle exposure without particle data", () => {
    expect(
      advise({ ...getDemoReading("Chennai"), pollutants: [] }, "Walking", "No particular concerns")
        .reason,
    ).not.toContain("Fine particles");
  });
  it("normalizes sample city searches", () => {
    expect(getDemoReading("  bEnGaLuRu  ").aqi).toBe(78);
  });
});

describe("history provenance", () => {
  it("preserves supplied intraday points", () => {
    const reading = getDemoReading("Bengaluru");
    expect(getHistory(reading, "24 hours")).toEqual(reading.history);
    expect(getHistory(reading, "24 hours")).toHaveLength(12);
  });
  it("never fabricates a seven-day series from hourly points", () => {
    expect(getHistory(getDemoReading("Bengaluru"), "7 days")).toEqual([]);
  });
  it("never displays stale history with unavailable provenance", () => {
    expect(
      getHistory({ ...getDemoReading("Bengaluru"), source: "unavailable" }, "24 hours"),
    ).toEqual([]);
  });
});
