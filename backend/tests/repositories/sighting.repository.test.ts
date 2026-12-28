import { describe, it, expect, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CreateSightingInput } from "#app/schemas/sighting.schema.js";
import type { CreatedSighting } from "#app/types/sighting.js";
import { createSupabaseSightingRepository } from "#app/infrastructure/repositories/supabase-sighting.repository.js";

//Valid input data for creating a sighting
const validSightingData: CreateSightingInput = {
  species: "Dog",
  description: "Dog spotted near the park",
  location: {
    latitude: 41.486,
    longitude: -2.53,
  },
  locationSource: "gps",
  animalCondition: "apparently_healthy",
  sightingDate: "2026-11-28T20:00:00.000Z",
};

//Mocked sighting data as it would be returned from the database
const sightingFromDatabase = {
  id: "sighting-123",
  species: "Dog",
  description: "Dog spotted near the park",
  latitude: 41.486,
  longitude: -2.53,
  location_source: "gps",
  animal_condition: "apparently_healthy",
  sighting_date: "2026-11-28T20:00:00.000Z",
  created_by: "550e8400-e29b-41d4-a716-446655440000",
  created_at: "2026-11-28T20:30:00.000Z",
};

//Expected output
const expectedSighting: CreatedSighting = {
  id: "sighting-123",
  species: "Dog",
  description: "Dog spotted near the park",
  location: {
    latitude: 41.486,
    longitude: -2.53,
  },
  locationSource: "gps",
  animalCondition: "apparently_healthy",
  sightingDate: "2026-11-28T20:00:00.000Z",
  createdBy: "550e8400-e29b-41d4-a716-446655440000",
  createdAt: "2026-11-28T20:30:00.000Z",
};

// Mock Supabase client for testing purposes
const createSupabaseMock = (response: {
  data: unknown;
  error: { message: string } | null;
}) => {
  const rpc = vi.fn().mockResolvedValue(response);
  return {
    supabase: { rpc } as unknown as SupabaseClient, //client who recives the repository
    rpc, //Simulated RPC function which we inspect with expect
  };
};

describe("Sighting Repository", () => {
  it("should return the expected object when a valid sighting is created", async () => {
    const supabaseMock = createSupabaseMock({
      data: [sightingFromDatabase],
      error: null,
    });
    const sightingRepository = createSupabaseSightingRepository(
      supabaseMock.supabase,
    );
    const result = await sightingRepository.create(validSightingData);
    expect(result).toEqual(expectedSighting);
    expect(supabaseMock.rpc).toHaveBeenCalledWith("create_sighting", {
      p_species: "Dog",
      p_description: "Dog spotted near the park",
      p_latitude: 41.486,
      p_longitude: -2.53,
      p_location_source: "gps",
      p_animal_condition: "apparently_healthy",
      p_sighting_date: "2026-11-28T20:00:00.000Z",
    });
  });
  it("should throw an error when Supabase returns an error", async () => {
    const supabaseMock = createSupabaseMock({
      data: null,
      error: { message: "Database error" },
    });
    const sightingRepository = createSupabaseSightingRepository(
      supabaseMock.supabase,
    );
    await expect(sightingRepository.create(validSightingData)).rejects.toThrow(
      "Database error",
    );
  });
  it("should throw an error when Supabase returns no data", async () => {
    const supabaseMock = createSupabaseMock({
      data: [],
      error: null,
    });
    const sightingRepository = createSupabaseSightingRepository(
      supabaseMock.supabase,
    );
    await expect(sightingRepository.create(validSightingData)).rejects.toThrow(
      "No data returned",
    );
  });
});
