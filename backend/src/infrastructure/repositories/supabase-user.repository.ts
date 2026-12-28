import type { SupabaseClient } from "@supabase/supabase-js";
import type { UserProfile } from "#app/types/user.js";
import type { UserRepository } from "#app/repositories/user.repository.js";

export const createSupabaseUserRepository = (
  supabase: SupabaseClient,
): UserRepository => {
  const findById = async (userId: string): Promise<UserProfile | null> => {
    const { data: user, error } = await supabase
      .from("users")
      .select("id, display_name, phone, phone_public")
      .eq("id", userId)
      .maybeSingle(); // Rrturns a single object or null if no rows are found

    //Security: Handle erros due to database issues or other unexpected problems
    if (error) {
      throw new Error(`Error fetching user by ID: ${error.message}`);
    }

    //Security: Handle the case where no user is found for the given ID
    if (!user) {
      return null;
    }

    return {
      id: user.id,
      displayName: user.display_name,
      phone: user.phone,
      phonePublic: user.phone_public,
    };
  };

  return {
    findById,
  };
};
