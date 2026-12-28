import type { Request, Response } from "express";
import { createSupabaseUserRepository } from "#app/infrastructure/repositories/supabase-user.repository.js";

export const getMe = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({
      status: "error",
      message: "Authentication required",
    });
    return;
  }

  if (!req.supabase) {
    res.status(500).json({
      status: "error",
      message: "Supabase client not initialized",
    });
    return;
  }

  const userRepository = createSupabaseUserRepository(req.supabase);
  const profile = await userRepository.findById(req.user.id);

  if (!profile) {
    res.status(404).json({
      status: "error",
      message: "User profile not found",
    });
    return;
  }

  res.status(200).json({
    status: "success",
    data: profile,
  });
};
