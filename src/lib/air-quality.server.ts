import { coordinatesSchema, type Coordinates } from "./geo";
import {
  locationSchema,
  normalizeProviderReading,
  unavailableReading,
  type ProviderLocation,
} from "./air-provider";
import type { AirReading } from "./air-quality";

async function readJson(url: URL) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    redirect: "manual",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Open-Meteo returned status ${response.status}`);
  return response.json();
}

async function requestProviderReading(city: string, location: ProviderLocation) {
  const url = new URL("https://air-quality-api.open-meteo.com/v1/air-quality");
  url.search = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: "us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide",
    hourly: "us_aqi",
    past_days: "1",
    forecast_days: "1",
    timezone: "GMT",
  }).toString();
  return normalizeProviderReading(city, location, await readJson(url), new Date());
}

function providerFailure(city: string, error: unknown) {
  console.error("Open-Meteo air-quality request failed", {
    message: error instanceof Error ? error.message : "Invalid provider response",
  });
  return unavailableReading(
    city,
    "Open-Meteo air-quality data is unavailable right now. Retry or choose another location; no sample data has been substituted.",
  );
}

export async function fetchAirReading(city: string): Promise<AirReading> {
  try {
    const lookup = new URL("https://geocoding-api.open-meteo.com/v1/search");
    lookup.search = new URLSearchParams({
      name: city,
      count: "1",
      language: "en",
      format: "json",
    }).toString();
    const location = locationSchema.parse(await readJson(lookup)).results?.[0];
    if (!location)
      return unavailableReading(
        city,
        "Open-Meteo could not find this city. Try a city name such as Bengaluru or London.",
      );
    return await requestProviderReading(city, location);
  } catch (error) {
    return providerFailure(city, error);
  }
}

export async function fetchAirReadingAtCoordinates(input: Coordinates): Promise<AirReading> {
  const city = "Current location";
  try {
    const coordinates = coordinatesSchema.parse(input);
    return await requestProviderReading(city, {
      name: "Your GPS location",
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
    });
  } catch (error) {
    return providerFailure(city, error);
  }
}
