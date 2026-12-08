
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import multer from "multer";

import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import { publicStats } from "./controllers/adminController.js";
import complaintRoutes from "./routes/complaintRoutes.js";

const app = express();

// Security
app.use(helmet());
const allowedOrigins = [
  "http://localhost:5173",
  "https://gramconnect-5.onrender.com",
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",").map((u) => u.trim()) : [])
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true
  })
);

// Request body
app.use(express.json({ limit: "1mb" }));

// API rate limiting
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false
  })
);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "GRAM CONNECT API"
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.get("/api/public/stats", publicStats);
app.use("/api/complaints", complaintRoutes);

// Unknown API route
app.use("/api", (req, res) => {
  res.status(404).json({
    message: "API route not found"
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: err.code === "LIMIT_FILE_SIZE"
        ? "Each file must be 50 MB or smaller."
        : err.code === "LIMIT_FILE_COUNT"
        ? "Maximum 5 attachments are allowed."
        : "File upload validation failed."
    });
  }

  if (
    err.message?.includes("Only JPEG, PNG, WebP")
  ) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

export default app;
