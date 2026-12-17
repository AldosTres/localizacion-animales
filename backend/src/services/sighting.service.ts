import type { CreateSightingInput } from "#app/schemas/sighting.schema.js";
import type { SightingRepository } from "#app/repositories/sighting.repository.js";

export const createSightingService = (repository: SightingRepository) => {
  return {
    createSighting: async (data: CreateSightingInput, userId: string) => {
      return repository.create(data, userId);
    },
  };
};
