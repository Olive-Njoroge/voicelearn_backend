import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import connectDB from "./config/db.js";
import smsRoutes from "./routes/sms.js";
// import voiceRoutes from "./routes/voice.js"; // Temporarily disabled for testing
import studentRoutes from "./routes/students.js";
import aiRoutes from "./routes/ai.js";
import errorHandler from "./middleware/errorHandler.js";
import { validateEnvironmentVariables } from "./utils/validation.js";

// Load environment variables
dotenv.config();

// Validate required environment variables
try {
  validateEnvironmentVariables();
} catch (error) {
  console.error("Environment validation failed:", error.message);
  process.exit(1);
}


const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/sms", smsRoutes);
// app.use("/api/voice", voiceRoutes); // Temporarily disabled for testing
app.use("/api/students", studentRoutes);
app.use("/api/ai", aiRoutes);

// Health check route
app.get("/", (req, res) => {
  res.json({ message: "Math Buddy API is running!" });
});

// Serve connection test page
app.get("/test", (req, res) => {
  res.sendFile(path.join(process.cwd(), "test", "connection-test.html"));
});

// Serve AI solver dashboard
app.get("/test/ai-solver-dashboard.html", (req, res) => {
  res.sendFile(path.join(process.cwd(), "test", "ai-solver-dashboard.html"));
});

// Serve teacher dashboard
app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(process.cwd(), "test", "teacher-dashboard.html"));
});

// Error handling middleware
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});