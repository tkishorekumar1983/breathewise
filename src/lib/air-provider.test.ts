import { describe, expect, it } from "vitest";
import { normalizeProviderReading, providerCategory, providerSchema } from "./air-provider";
import { advise, getHistory } from "./air-quality";

const now = new Date("2026-12-11T10:20:00Z");
const location = { name: "Bengaluru", country: "India", latitude: 12.97194, longitude: 77.59369 };
const response = {
  current: {
    time: "2026-12-11T10:00",
    us_aqi: 86,
    pm2_5: 11.4,
    pm10: 12.5,
    nitrogen_dioxide: 8.3,
    ozone: 119,
    sulphur_dioxide: 5.4,
    carbon_monoxide: 306,
  },
  current_units: {
    pm2_5: "μg/m³",
    pm10: "μg/m³",
    nitrogen_dioxide: "μg/m³",
    ozone: "μg/m³",
    sulphur_dioxide: "μg/m³",
    carbon_monoxide: "μg/m³",
  },
  hourly: {
    time: [
      "2026-12-10T08:00",
      "2026-12-10T10:00",
      "2026-12-11T09:00",
      "2026-12-11T10:00",
      "2026-12-11T11:00",
    ],
    us_aqi: [30, 65, null, 86, 90],
  },
};
describe("provider normalization and provenance", () => {
  it("uses actual provider values and preserves all six pollutant units", () => {
    const reading = normalizeProviderReading("Bengaluru", location, response, now);
    expect(reading.aqi).toBe(86);
    expect(reading.category).toBe("Moderate");
    expect(reading.source).toBe("live");
    expect(reading.pollutants.map((p) => p.value)).toEqual([11.4, 12.5, 8.3, 119, 5.4, 306]);
    expect(reading.pollutants.map((p) => p.unit)).toEqual(Array(6).fill("μg/m³"));
  });
  it("records source, matched location, model time and retrieval time", () => {
    const reading = normalizeProviderReading("Bengaluru", location, response, now);
    expect(reading.updatedAt).toBe("2026-12-11T10:00:00.000Z");
    expect(reading.provider).toMatchObject({
      name: "Open-Meteo",
      url: "https://open-meteo.com/en/docs/air-quality-api",
      kind: "model",
      location: "Bengaluru, India",
      fetchedAt: "2026-12-11T10:20:00.000Z",
    });
  });
  it("never creates an AQI from pollutants when current AQI is missing", () => {
    const reading = normalizeProviderReading(
      "Bengaluru",
      location,
      { ...response, current: { ...response.current, us_aqi: null } },
      now,
    );
    expect(reading.aqi).toBeNull();
    expect(reading.category).toBeNull();
    expect(advise(reading, "Walking", "No particular concerns").level).toBe("unknown");
  });
  it("keeps missing pollutant values missing", () => {
    const reading = normalizeProviderReading(
      "Bengaluru",
      location,
      { ...response, current: { time: response.current.time, us_aqi: 0 } },
      now,
    );
    expect(reading.aqi).toBe(0);
    expect(reading.category).toBe("Good");
    expect(reading.pollutants.every((p) => p.value === null)).toBe(true);
  });
  it("does not display forecasts, missing points or older points as recent history", () => {
    const reading = normalizeProviderReading("Bengaluru", location, response, now);
    expect(getHistory(reading, "24 hours")).toEqual([
      { time: "2026-12-10T10:00:00.000Z", aqi: 65 },
      { time: "2026-12-11T10:00:00.000Z", aqi: 86 },
    ]);
    expect(getHistory(reading, "7 days")).toEqual([]);
  });
  it.each(["2026-12-11T04:19", "2026-12-11T12:00", "invalid"])(
    "rejects stale, future or invalid current time %s",
    (time) => {
      const reading = normalizeProviderReading(
        "Bengaluru",
        location,
        { ...response, current: { ...response.current, time } },
        now,
      );
      expect(reading.source).toBe("unavailable");
      expect(reading.aqi).toBeNull();
      expect(reading.history).toEqual([]);
    },
  );
  it("does not invent values when the current block is absent", () => {
    expect(normalizeProviderReading("Bengaluru", location, {}, now).source).toBe("unavailable");
  });
  it.each([-1, Infinity, NaN])("rejects invalid provider AQI %s", (us_aqi) => {
    expect(
      providerSchema.safeParse({ ...response, current: { ...response.current, us_aqi } }).success,
    ).toBe(false);
  });
});

describe("documented provider US AQI categories", () => {
  it.each([
    [0, "Good"],
    [50, "Good"],
    [51, "Moderate"],
    [100, "Moderate"],
    [101, "Unhealthy for sensitive groups"],
    [150, "Unhealthy for sensitive groups"],
    [151, "Unhealthy"],
    [200, "Unhealthy"],
    [201, "Very unhealthy"],
    [300, "Very unhealthy"],
    [301, "Hazardous"],
    [500, "Hazardous"],
  ] as const)("maps AQI %s to %s", (aqi, category) => {
    expect(providerCategory(aqi)).toBe(category);
  });
  it.each([null, undefined, -1, Infinity, NaN])(
    "does not categorize missing or invalid AQI %s",
    (aqi) => {
      expect(providerCategory(aqi)).toBeNull();
    },
  );
});
