import { describe, it, expect } from "vitest";
import { createSupabaseUserRepository } from "#app/infrastructure/repositories/supabase-user.repository.js";
import type { SupabaseClient } from "@supabase/supabase-js";

const userId = "550e8400-e29b-41d4-a716-446655440000";

const createSupabaseMock = (response: {
  data: unknown;
  error: { message: string } | null;
}) => {
  return {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => response,
        }),
      }),
    }),
  } as unknown as SupabaseClient;
};

describe("Supabase User Repository", () => {
  it("should return a user profile when the user exists", async () => {
    const userFromDatabase = {
      id: userId,
      display_name: "John Doe",
      phone: "+1234567890",
      phone_public: true,
    };

    const expectedUser = {
      id: userId,
      displayName: "John Doe",
      phone: "+1234567890",
      phonePublic: true,
    };

    const supabaseMock = createSupabaseMock({
      data: userFromDatabase,
      error: null,
    });

    const userRepository = createSupabaseUserRepository(supabaseMock);
    const result = await userRepository.findById(userId);

    expect(result).toEqual(expectedUser);
  });

  it("should return null when the user does not exist", async () => {
    const supabaseMock = createSupabaseMock({
      data: null,
      error: null,
    });

    const userRepository = createSupabaseUserRepository(supabaseMock);
    const result = await userRepository.findById(userId);

    expect(result).toBeNull();
  });

  it("should throw an error when the database query fails", async () => {
    const supabaseMock = createSupabaseMock({
      data: null,
      error: { message: "Database error" },
    });

    const userRepository = createSupabaseUserRepository(supabaseMock);

    await expect(userRepository.findById(userId)).rejects.toThrow(
      "Error fetching user by ID: Database error",
    );
  });
});
