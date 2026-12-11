import { queryOptions } from "@tanstack/react-query";
import { getAirReading } from "./air-quality.functions";

export const airReadingOptions = (city: string) =>
  queryOptions({
    queryKey: ["air-reading", city],
    queryFn: () => getAirReading({ data: { city } }),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
