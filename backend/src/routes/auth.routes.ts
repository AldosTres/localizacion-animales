import { Router } from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { getMe } from "../controllers/auth.controller.js";

const router = Router();

router.get("/me", authenticateUser, getMe);

export default router;
