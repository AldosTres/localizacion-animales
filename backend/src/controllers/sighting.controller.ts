import type { Request, Response } from "express";
import { z } from "zod";
import { createSightingSchema } from "#app/schemas/sighting.schema.js";
import { createSupabaseSightingRepository } from "#app/infrastructure/repositories/supabase-sighting.repository.js";
import { createSightingService } from "#app/services/sighting.service.js";

export const createSighting = async (
  req: Request,
  res: Response,
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({
      status: "error",
      message: "Authentication required",
    });
    return;
  }

  if (!req.supabase) {
    res.status(500).json({
      status: "error",
      message: "Supabase client not initialized",
    });
    return;
  }

  //validate the request body against the schema
  const validation = createSightingSchema.safeParse(req.body);

  if (!validation.success) {
    //flattenError allows us to get a more readable format of the validation errors, which can be useful for debugging and providing feedback to the client.
    const issues = z.flattenError(validation.error).fieldErrors;

    res.status(400).json({
      status: "error",
      message: "Invalid request body",
      issues,
    });
    return;
  }

  //create the repository and service instances
  const sightingRepository = createSupabaseSightingRepository(req.supabase);
  const sightingService = createSightingService(sightingRepository);

  const sighting = await sightingService.createSighting(validation.data);

  res.status(201).json({
    status: "success",
    data: sighting,
  });
};
