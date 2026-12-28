import type { User, SupabaseClient } from "@supabase/supabase-js";

/**
 * Import the User type from the Supabase library and extend the Express Request interface to include
 * an optional user property of type User. This allows for type-safe access to the authenticated user
 * in request handlers.
 */

declare global {
  namespace Express {
    interface Request {
      user?: User;
      supabase?: SupabaseClient;
    }
  }
}

export {};
