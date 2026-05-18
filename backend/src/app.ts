import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// Standard middlewares
app.use(cors());
app.use(express.json());

// Base healthcheck route
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date() });
});

// Import routes
import authRoutes from "./routes/auth";
import leadRoutes from "./routes/leads";
import courseRoutes from "./routes/courses";
import messageRoutes from "./routes/messages";
import analyticsRoutes from "./routes/analytics";
import webhookRoutes from "./routes/webhook"; // Will be created in Phase 3

// Register routes
app.use("/api/auth", authRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/webhook", webhookRoutes);

export default app;
