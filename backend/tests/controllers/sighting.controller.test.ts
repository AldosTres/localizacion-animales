import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import type { User, SupabaseClient } from "@supabase/supabase-js";

import { createSighting } from "#app/controllers/sighting.controller.js";
import { createSightingService } from "#app/services/sighting.service.js";
import { createSupabaseSightingRepository } from "#app/infrastructure/repositories/supabase-sighting.repository.js";

vi.mock(
  "#app/infrastructure/repositories/supabase-sighting.repository.js",
  () => ({
    createSupabaseSightingRepository: vi.fn(),
  }),
);

vi.mock("#app/services/sighting.service.js", () => ({
  createSightingService: vi.fn(),
}));

type MockRequest = Request & {
  user: User;
  supabase: SupabaseClient;
};

describe("createSighting controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const validSightingData = {
    species: "Dog",
    description: "Brown dog near the park",
    location: {
      latitude: 41.766,
      longitude: -2.479,
    },
    locationSource: "gps",
    animalCondition: "apparently_healthy",
    sightingDate: "2026-12-21T17:00:00.000Z",
  };

  const createdSighting = {
    id: "sighting-123",
    species: "Dog",
    description: "Brown dog near the park",
    location: {
      latitude: 41.766,
      longitude: -2.479,
    },
    locationSource: "gps",
    animalCondition: "apparently_healthy",
    sightingDate: "2026-12-21T17:00:00.000Z",
    createdBy: "test-user-id",
    createdAt: "2026-12-21T17:05:00.000Z",
  };

  const createMockRequest = (overrides: Record<string, unknown> = {}) =>
    ({
      body: validSightingData,
      user: { id: "test-user-id" },
      supabase: {},
      ...overrides,
    }) as unknown as MockRequest;

  const createMockResponse = () =>
    ({
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    }) as unknown as Response;

  it("should return 400 when the request body is invalid", async () => {
    const req = createMockRequest({
      body: {
        ...validSightingData,
        species: "",
      },
    });

    const res = createMockResponse();

    await createSighting(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "error",
        message: "Invalid request body",
      }),
    );

    expect(createSightingService).not.toHaveBeenCalled();
  });

  it("should return 401 when the user is not authenticated", async () => {
    const req = createMockRequest({
      user: undefined,
    });

    const res = createMockResponse();

    await createSighting(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "error",
        message: "Authentication required",
      }),
    );
  });

  it("should return 500 when the Supabase client is not initialized", async () => {
    const req = createMockRequest({
      supabase: undefined,
    });

    const res = createMockResponse();

    await createSighting(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "error",
        message: "Supabase client not initialized",
      }),
    );
  });

  it("should create a sighting successfully", async () => {
    const mockRepository = {
      create: vi.fn().mockResolvedValue(createdSighting),
    };

    const mockCreateSighting = vi.fn().mockResolvedValue(createdSighting);

    vi.mocked(createSupabaseSightingRepository).mockReturnValue(mockRepository);

    vi.mocked(createSightingService).mockReturnValue({
      createSighting: mockCreateSighting,
    });

    const req = createMockRequest();
    const res = createMockResponse();

    await createSighting(req, res);

    expect(createSupabaseSightingRepository).toHaveBeenCalledWith(req.supabase);

    expect(createSightingService).toHaveBeenCalledWith(mockRepository);

    expect(mockCreateSighting).toHaveBeenCalledWith(validSightingData);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      status: "success",
      data: createdSighting,
    });
  });
});
