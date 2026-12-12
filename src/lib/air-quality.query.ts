import { queryOptions } from "@tanstack/react-query";
import { getAirReading } from "./air-quality.functions";
import type { Coordinates } from "./geo";

export const airReadingOptions = (city: string, coordinates: Coordinates | null = null) =>
  queryOptions({
    queryKey: ["air-reading", city, coordinates],
    queryFn: () =>
      getAirReading({ data: coordinates ? { city, coordinates } : { city } }),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
