import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { fetchAirReading } from "./air-quality.server";

export const getAirReading = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z.object({ city: z.string().trim().min(1).max(100) }).parse(input),
  )
  .handler(({ data }) => fetchAirReading(data.city));
