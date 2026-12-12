import { z } from "zod";

export const coordinatesSchema = z
  .object({
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
  })
  .strict();

export type Coordinates = z.infer<typeof coordinatesSchema>;

export const locationInputSchema = z.object({
  city: z.string().trim().min(1).max(100),
  coordinates: coordinatesSchema.optional(),
});

export function geolocationErrorMessage(code: number) {
  if (code === 1)
    return "Location permission was denied. Allow location access in your browser settings, or choose a city.";
  if (code === 2)
    return "Your position is unavailable right now. Move outdoors or choose a city instead.";
  if (code === 3) return "Finding your location took too long. Try again or choose a city.";
  return "We could not access your location. Try again or choose a city.";
}
