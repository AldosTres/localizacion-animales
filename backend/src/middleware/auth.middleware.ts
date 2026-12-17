import type { Request, Response, NextFunction } from "express";
import { supabase } from "#app/config/supabase.js";
import { createUserSupabaseClient } from "#app/config/supabase-user.js";

export const authenticateUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      res.status(401).json({
        status: "error",
        message: "Authentication required",
      });
      return;
    }

    const token = authorization.slice(7);

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      res.status(401).json({
        status: "error",
        message: "Invalid or expired token",
      });
      return;
    }

    req.user = user;
    req.supabase = createUserSupabaseClient(token); // Create a Supabase client with the user's access token

    next();
  } catch {
    res.status(500).json({
      status: "error",
      message: "Authentication error",
    });
  }
};
