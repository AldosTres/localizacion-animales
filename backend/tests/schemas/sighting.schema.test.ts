import { describe, it, expect } from "vitest";
import {
  animalConditionSchema,
  locationSchema,
  locationSourceSchema,
  createSightingSchema,
} from "#app/schemas/sighting.schema.js";

describe("animalConditionSchema", () => {
  it("should accept valid animal conditions", () => {
    const result = animalConditionSchema.safeParse("injured");

    expect(result.success).toBe(true);
  });

  it("should reject invalid animal conditions", () => {
    const result = animalConditionSchema.safeParse("sick");

    expect(result.success).toBe(false);
  });
});

describe("locationSourceSchema", () => {
  it("should accept valid location sources", () => {
    const result = locationSourceSchema.safeParse("gps");

    expect(result.success).toBe(true);
  });

  it("should reject invalid location sources", () => {
    const result = locationSourceSchema.safeParse("satellite");

    expect(result.success).toBe(false);
  });
});

describe("locationSchema", () => {
  it("should accept valid coordinates", () => {
    const result = locationSchema.safeParse({
      latitude: 40.7128,
      longitude: -74.006,
    });

    expect(result.success).toBe(true);
  });

  it("should reject invalid coordinates", () => {
    const result = locationSchema.safeParse({
      latitude: 100,
      longitude: -74.006,
    });

    expect(result.success).toBe(false);
  });
});

describe("createSightingSchema", () => {
  const validData = {
    species: "Dog",
    description: "Saw a dog near the park",
    location: {
      latitude: 41.486,
      longitude: -2.53,
    },
    locationSource: "gps",
    animalCondition: "apparently_healthy",
    sightingDate: "2026-11-28T20:00:00.000Z",
  };

  it("should accept valid sighting data", () => {
    const result = createSightingSchema.safeParse(validData);

    expect(result.success).toBe(true);
  });

  it("should accept sighting data without description", () => {
    const { description, ...dataWithoutDescription } = validData;

    const result = createSightingSchema.safeParse(dataWithoutDescription);

    expect(result.success).toBe(true);
  });

  it("should reject sighting data with an empty description", () => {
    const invalidData = {
      ...validData,
      description: "",
    };

    const result = createSightingSchema.safeParse(invalidData);

    expect(result.success).toBe(false);
  });

  it("should reject sighting data with invalid coordinates", () => {
    const invalidData = {
      ...validData,
      location: {
        latitude: 100,
        longitude: -74.006,
      },
    };

    const result = createSightingSchema.safeParse(invalidData);

    expect(result.success).toBe(false);
  });

  it("should reject sighting data with an invalid date", () => {
    const invalidData = {
      ...validData,
      sightingDate: "not-a-date",
    };

    const result = createSightingSchema.safeParse(invalidData);

    expect(result.success).toBe(false);
  });
});
