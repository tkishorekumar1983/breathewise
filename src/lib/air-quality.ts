export type Category =
  | "Good"
  | "Moderate"
  | "Unhealthy for sensitive groups"
  | "Unhealthy"
  | "Very unhealthy"
  | "Hazardous";
export type Activity =
  "Outdoor exercise" | "Walking" | "Cycling" | "Commuting" | "Outdoor work" | "Indoor activities";
export type Sensitivity =
  "No particular concerns" | "Respiratory sensitivity" | "Prefer not to say";
export type AirReading = {
  city: string;
  country: string;
  aqi: number | null;
  category: Category | null;
  source: "demo" | "live" | "unavailable";
  updatedAt: string | null;
  pollutants: { name: string; value: number | null; unit: string; description: string }[];
  history: { time: string; aqi: number }[];
  provider?: {
    name: string;
    url: string;
    attribution: string;
    kind: "model";
    location: string;
    latitude: number;
    longitude: number;
    fetchedAt: string;
  };
  error?: string;
};
export const activities: Activity[] = [
  "Outdoor exercise",
  "Walking",
  "Cycling",
  "Commuting",
  "Outdoor work",
  "Indoor activities",
];
export const sensitivities: Sensitivity[] = [
  "No particular concerns",
  "Respiratory sensitivity",
  "Prefer not to say",
];
const samples = [
  { city: "Bengaluru", country: "India", aqi: 78, category: "Moderate" },
  { city: "Chennai", country: "India", aqi: 46, category: "Good" },
  { city: "Mumbai", country: "India", aqi: 118, category: "Unhealthy for sensitive groups" },
  { city: "New Delhi", country: "India", aqi: 186, category: "Unhealthy" },
  { city: "London", country: "United Kingdom", aqi: 38, category: "Good" },
  { city: "New York", country: "United States", aqi: 62, category: "Moderate" },
] satisfies { city: string; country: string; aqi: number; category: Category }[];
export const cities = samples.map((s) => s.city);
export function getDemoReading(city: string): AirReading {
  const sample = samples.find((s) => s.city.toLowerCase() === city.trim().toLowerCase());
  if (!sample)
    return {
      city: city.trim(),
      country: "",
      aqi: null,
      category: null,
      source: "unavailable",
      updatedAt: null,
      pollutants: [],
      history: [],
    };
  return {
    ...sample,
    source: "demo",
    updatedAt: "2026-11-28T08:30:00Z",
    pollutants: [
      { name: "PM2.5", value: 24.6, unit: "µg/m³", description: "Fine particles" },
      { name: "PM10", value: 52.8, unit: "µg/m³", description: "Coarse particles" },
      { name: "NO₂", value: 18.2, unit: "µg/m³", description: "Nitrogen dioxide" },
      { name: "O₃", value: 42.1, unit: "µg/m³", description: "Ozone" },
      { name: "SO₂", value: 6.4, unit: "µg/m³", description: "Sulfur dioxide" },
      { name: "CO", value: 0.7, unit: "mg/m³", description: "Carbon monoxide" },
    ],
    history: [52, 48, 42, 39, 46, 65, 84, 92, 87, 82, 79, sample.aqi].map((aqi, i) => ({
      time: `${String(i * 2).padStart(2, "0")}:00`,
      aqi,
    })),
  };
}
export function advise(reading: AirReading, activity: Activity, sensitivity: Sensitivity) {
  if (
    reading.source === "unavailable" ||
    reading.aqi === null ||
    !Number.isFinite(reading.aqi) ||
    reading.aqi < 0 ||
    reading.category === null
  )
    return {
      title: "Check local air quality first",
      level: "unknown",
      reason:
        "Air-quality information is unavailable. We cannot assess conditions without a provider reading.",
      action: "Check your local monitoring service before planning outdoor activity.",
    };
  const rank = [
    "Good",
    "Moderate",
    "Unhealthy for sensitive groups",
    "Unhealthy",
    "Very unhealthy",
    "Hazardous",
  ].indexOf(reading.category);
  const sensitive = sensitivity === "Respiratory sensitivity";
  const strenuous =
    activity === "Outdoor exercise" || activity === "Cycling" || activity === "Outdoor work";
  const reason = `The supplied AQI category is ${reading.category.toLowerCase()} (${reading.aqi}).${strenuous ? " Longer or strenuous activity increases the amount of air you breathe." : ""}${sensitive ? " Your respiratory sensitivity calls for extra caution." : ""}${reading.pollutants.find((p) => p.name === "PM2.5" && p.value !== null) ? " Fine particles can reach deep into the lungs." : ""}`;
  if (activity === "Indoor activities")
    return {
      title: "A good day to stay active indoors",
      level: "good",
      reason,
      action:
        "Choose an indoor activity. Reduce indoor smoke and use filtration if available; check outdoor conditions before opening windows.",
    };
  if (rank >= 3 || (rank >= 2 && sensitive))
    return {
      title: "Choose an indoor alternative",
      level: "caution",
      reason,
      action:
        "Avoid prolonged or strenuous outdoor activity. If travel is necessary, limit time near traffic and consider a well-fitting particulate respirator.",
    };
  if (rank >= 2 || (rank === 1 && sensitive))
    return {
      title: "Keep it light and take breaks",
      level: "caution",
      reason,
      action:
        "Shorten your outdoor session, choose quieter streets, and move indoors if you feel discomfort.",
    };
  return {
    title: rank === 0 ? "Enjoy your time outdoors" : "You can head out, with a little care",
    level: "good",
    reason,
    action:
      rank === 0
        ? "Conditions are generally suitable for your activity. Prefer routes away from heavy traffic."
        : "Most people can continue their activity. Choose green routes away from traffic and avoid pushing through discomfort.",
  };
}
export const disclaimer =
  "General air-quality guidance, not medical advice. This does not diagnose conditions or prescribe treatment. Follow local health advisories and seek professional care for health concerns.";

export type HistoryPeriod = "24 hours" | "7 days";
export function getHistory(reading: AirReading, period: HistoryPeriod) {
  // The adapter supplies intraday observations only, not daily aggregates.
  if (reading.source === "unavailable" || period === "7 days") return [];
  return reading.history.filter((point) => Number.isFinite(point.aqi) && point.aqi >= 0);
}

export function readingLabel(reading: AirReading) {
  return reading.source === "live"
    ? "Current model estimate"
    : reading.source === "demo"
      ? "Sample data"
      : "Data unavailable";
}

export function formatReadingTime(value: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return "Time unavailable";
  return (
    new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }).format(new Date(value)) + " UTC"
  );
}
