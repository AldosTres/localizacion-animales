import express from "express";
import healthRoutes from "./routes/health.routes.js";
import errorHandler from "./middleware/error.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import sightingRoutes from "./routes/sighting.routes.js";

const app = express();

const PORT = 3000;

// Middlewares
app.use(express.json());

// Routes
app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/sightings", sightingRoutes);

// 404 - Route not found
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "Route not found",
  });
});

//Error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
