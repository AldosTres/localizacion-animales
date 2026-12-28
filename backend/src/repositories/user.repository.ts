import type { SupabaseClient } from "@supabase/supabase-js";
import type { UserProfile } from "#app/types/user.js";

export interface UserRepository {
  findById(userId: string): Promise<UserProfile | null>;
}
