import { describe, it, expect, vi } from "vitest";
import type { CreateSightingInput } from "#app/schemas/sighting.schema.js";
import { createSightingService } from "#app/services/sighting.service.js";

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

const userId = "550e8400-e29b-41d4-a716-446655440000";

const createdSighting = {
  id: "sighting-123",
  species: validSightingData.species,
  description: validSightingData.description ?? null,
  location: validSightingData.location,
  locationSource: validSightingData.locationSource,
  animalCondition: validSightingData.animalCondition,
  sightingDate: validSightingData.sightingDate,
  createdBy: userId,
  createdAt: "2026-11-28T20:30:00.000Z",
};

describe("createSighting", () => {
  it("should create a sighting using the repository", async () => {
    const repository = {
      create: vi.fn().mockResolvedValue(createdSighting),
    };

    const service = createSightingService(repository);

    const result = await service.createSighting(validSightingData, userId);

    expect(repository.create).toHaveBeenCalledWith(validSightingData, userId);
    expect(result).toEqual(createdSighting);
  });
  it("should create a sighting without a description", async () => {
    const { description, ...sightingData } = validSightingData;

    const sightingWithoutDescription = {
      ...createdSighting,
      description: null,
    };

    const repository = {
      create: vi.fn().mockResolvedValue(sightingWithoutDescription),
    };

    const service = createSightingService(repository);

    const result = await service.createSighting(sightingData, userId);

    expect(repository.create).toHaveBeenCalledWith(sightingData, userId);
    expect(result).toEqual(sightingWithoutDescription);
  });
});
