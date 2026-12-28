import type { CreateSightingInput } from "#app/schemas/sighting.schema.js";
import type { CreatedSighting } from "#app/types/sighting.js";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface SightingRepository {
  create(data: CreateSightingInput): Promise<CreatedSighting>;
}
