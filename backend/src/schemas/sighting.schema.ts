import { z } from "zod";

export const animalConditionSchema = z.enum([
  "apparently_healthy",
  "injured",
  "unknown",
  "dead",
]);

export const locationSourceSchema = z.enum(["gps", "manual"]);

export const locationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const createSightingSchema = z.object({
  species: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(500).optional(),
  location: locationSchema,
  locationSource: locationSourceSchema,
  animalCondition: animalConditionSchema,
  sightingDate: z.iso.datetime(),
});

export type CreateSightingInput = z.infer<typeof createSightingSchema>;
