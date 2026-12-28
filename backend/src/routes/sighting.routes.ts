import { Router } from "express";
import { authenticateUser } from "#app/middleware/auth.middleware.js";
import { createSighting } from "#app/controllers/sighting.controller.js";

const router = Router();

router.post("/", authenticateUser, createSighting);

export default router;
