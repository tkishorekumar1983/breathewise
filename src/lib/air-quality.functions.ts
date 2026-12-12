import { createServerFn } from "@tanstack/react-start";
import { fetchAirReading, fetchAirReadingAtCoordinates } from "./air-quality.server";
import { locationInputSchema } from "./geo";

export const getAirReading = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => locationInputSchema.parse(input))
  .handler(({ data }) =>
    data.coordinates
      ? fetchAirReadingAtCoordinates(data.coordinates)
      : fetchAirReading(data.city),
  );
