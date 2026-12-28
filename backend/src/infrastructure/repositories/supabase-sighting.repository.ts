import type { SupabaseClient } from "@supabase/supabase-js";
import type { CreateSightingInput } from "#app/schemas/sighting.schema.js";
import type { CreatedSighting } from "#app/types/sighting.js";
import type { SightingRepository } from "#app/repositories/sighting.repository.js";

export const createSupabaseSightingRepository = (
  supabase: SupabaseClient,
): SightingRepository => {
  const create = async (
    input: CreateSightingInput,
  ): Promise<CreatedSighting> => {
    const { data: sightings, error } = await supabase.rpc("create_sighting", {
      p_species: input.species,
      p_description: input.description ?? null,
      p_latitude: input.location.latitude,
      p_longitude: input.location.longitude,
      p_location_source: input.locationSource,
      p_animal_condition: input.animalCondition,
      p_sighting_date: input.sightingDate,
    });

    //Security: Handle errors before proceeding to process the data returned from the RPC call.
    if (error) {
      throw new Error(`Failed to create sighting: ${error.message}`);
    }

    const sighting = sightings?.[0];

    if (!sighting) {
      throw new Error("Failed to create sighting: No data returned");
    }

    return {
      id: sighting.id,
      species: sighting.species,
      description: sighting.description,
      location: {
        latitude: sighting.latitude,
        longitude: sighting.longitude,
      },
      locationSource: sighting.location_source,
      animalCondition: sighting.animal_condition,
      sightingDate: sighting.sighting_date,
      createdBy: sighting.created_by,
      createdAt: sighting.created_at,
    };
  };
  return {
    create,
  };
};
