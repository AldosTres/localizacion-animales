import type { CreateSightingInput } from "#app/schemas/sighting.schema.js";
import type { CreatedSighting } from "#app/types/sighting.js";

export interface SightingRepository {
  create(data: CreateSightingInput, userId: string): Promise<CreatedSighting>;
}
