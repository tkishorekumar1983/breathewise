import { z } from "zod";
import type { AirReading, Category } from "./air-quality";

export const PROVIDER_URL = "https://open-meteo.com/en/docs/air-quality-api";
export const locationSchema = z.object({
  results: z
    .array(
      z.object({
        name: z.string(),
        country: z.string().optional(),
        admin1: z.string().optional(),
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
      }),
    )
    .optional(),
});
export type ProviderLocation = NonNullable<z.infer<typeof locationSchema>["results"]>[number];
const value = z.number().finite().nonnegative().nullable().optional();
export const providerSchema = z.object({
  current: z
    .object({
      time: z.string(),
      us_aqi: value,
      pm2_5: value,
      pm10: value,
      nitrogen_dioxide: value,
      ozone: value,
      sulphur_dioxide: value,
      carbon_monoxide: value,
    })
    .optional(),
  current_units: z.record(z.string(), z.string()).optional(),
  hourly: z
    .object({
      time: z.array(z.string()),
      us_aqi: z.array(z.number().finite().nonnegative().nullable()),
    })
    .optional(),
});

// Open-Meteo's documented US AQI bands, not inferred pollutant thresholds.
export function providerCategory(aqi: number | null | undefined): Category | null {
  if (aqi == null || !Number.isFinite(aqi) || aqi < 0) return null;
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy for sensitive groups";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very unhealthy";
  return "Hazardous";
}

export function unavailableReading(city: string, error: string): AirReading {
  return {
    city,
    country: "",
    aqi: null,
    category: null,
    source: "unavailable",
    updatedAt: null,
    pollutants: [],
    history: [],
    error,
  };
}

export function normalizeProviderReading(
  city: string,
  location: ProviderLocation,
  input: unknown,
  now: Date,
): AirReading {
  const data = providerSchema.parse(input);
  const current = data.current;
  const timestamp = current ? Date.parse(current.time + "Z") : NaN;
  // Don't call an old model value current, or silently fall back to samples.
  if (
    !current ||
    !Number.isFinite(timestamp) ||
    timestamp > now.getTime() + 3600000 ||
    now.getTime() - timestamp > 6 * 3600000
  ) {
    return unavailableReading(
      city,
      "Open-Meteo did not supply a recent current reading. Please try again later.",
    );
  }
  const aqi = current.us_aqi ?? null;
  const pollutants = [
    { field: "pm2_5", name: "PM2.5", description: "Fine particles" },
    { field: "pm10", name: "PM10", description: "Coarse particles" },
    { field: "nitrogen_dioxide", name: "NO₂", description: "Nitrogen dioxide" },
    { field: "ozone", name: "O₃", description: "Ozone" },
    { field: "sulphur_dioxide", name: "SO₂", description: "Sulfur dioxide" },
    { field: "carbon_monoxide", name: "CO", description: "Carbon monoxide" },
  ] as const;
  return {
    city,
    country: location.country ?? "",
    aqi,
    category: providerCategory(aqi),
    source: "live",
    updatedAt: new Date(timestamp).toISOString(),
    pollutants: pollutants.map((p) => ({
      name: p.name,
      value: current[p.field] ?? null,
      unit: data.current_units?.[p.field] ?? "",
      description: p.description,
    })),
    history: (data.hourly?.time ?? []).flatMap((time, i) => {
      const pointTime = Date.parse(time + "Z");
      const pointAqi = data.hourly?.us_aqi[i];
      if (
        pointAqi == null ||
        !Number.isFinite(pointTime) ||
        pointTime > timestamp ||
        pointTime < timestamp - 24 * 3600000
      )
        return [];
      return [{ time: new Date(pointTime).toISOString(), aqi: pointAqi }];
    }),
    provider: {
      name: "Open-Meteo",
      url: PROVIDER_URL,
      attribution: "CAMS ENSEMBLE / Copernicus Atmosphere Monitoring Service",
      kind: "model",
      location: [location.name, location.admin1, location.country].filter(Boolean).join(", "),
      latitude: location.latitude,
      longitude: location.longitude,
      fetchedAt: now.toISOString(),
    },
    ...(aqi === null
      ? {
          error:
            "Open-Meteo has no current AQI for this location. Available pollutant values are shown without inferring AQI.",
        }
      : {}),
  };
}
