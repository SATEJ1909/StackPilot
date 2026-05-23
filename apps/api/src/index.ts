import "./env.js";
import express from "express";
import http from "http";
import cors from "cors";
import mongoose from "mongoose";
import AuthRouter from "./features/auth/auth.routes.js";
import ProjectRouter from "./features/project/project.routes.js";
import LogsRouter from "./features/logs/logs.routes.js";
import ErrorRouter from "./features/error-group/error.routes.js";
import "./workers/log.worker.js";

import { initializeRateLimiters } from "./middleware/rateLimiter.js";
import { initializeSocket } from "./lib/socket.js";
import { createCorsOptions, createOpenCorsOptions, getPrimaryFrontendOrigin } from "./lib/cors.js";
import { validateAiConfig } from "./lib/aiConfig.js";

const app = express();
const server = http.createServer(app);
initializeSocket(server);

// Trust Render's reverse proxy for X-Forwarded-* headers
app.set('trust proxy', 1);

app.disable("x-powered-by");
app.use(express.json());

// Unified CORS middleware:
// - POST/OPTIONS on /api/v1/logs → open CORS (SDK ingest from any origin)
// - Everything else → restricted to configured frontend origins
const openCors = cors(createOpenCorsOptions());
const restrictedCors = cors(createCorsOptions());

app.use((req, res, next) => {
  const isLogIngest =
    req.path === "/api/v1/logs" &&
    (req.method === "POST" || req.method === "OPTIONS");

  if (isLogIngest) {
    openCors(req, res, next);
  } else {
    restrictedCors(req, res, next);
  }
});

// Apply global rate limiter
app.use("/api/v1/auth", AuthRouter);
app.use("/api/v1/project", ProjectRouter);
app.use("/api/v1/logs", LogsRouter);
app.use("/api/v1/error", ErrorRouter);
app.use("/health" , (_req, res)=>{
    console.log("Health check Success");
    res.status(200).json({ status: "ok" });
})

const PORT = process.env.PORT || 5000;

async function main(){
    validateEnvironment();

    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
        throw new Error("MONGO_URI is required");
    }

    await mongoose.connect(mongoUri);

    // Validate AI configuration (GEMINI/GROK/OPENROUTER keys)
    validateAiConfig();

    const { globalRateLimiter } = await initializeRateLimiters();

    app.use("/api", globalRateLimiter);
    
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    
    // Graceful shutdown handler for Render deployments
    process.on('SIGTERM', () => {
        console.log('[Server] SIGTERM received, shutting down gracefully...');
        server.close(() => {
            console.log('[Server] HTTP server closed');
            process.exit(0);
        });
        // Force shutdown after 30 seconds
        setTimeout(() => {
            console.error('[Server] Forced shutdown after 30s timeout');
            process.exit(1);
        }, 30000);
    });
}

function validateEnvironment() {
    const required = [
        "MONGO_URI",
        "JWT_SECRET",
        "GITHUB_CLIENT_ID",
        "GITHUB_CLIENT_SECRET",
    ];

    const missing = required.filter((key) => !process.env[key]);

    // Require either GEMINI_API_KEY (new) or OPENROUTER_API_KEY (legacy)
    if (!process.env.GEMINI_API_KEY && !process.env.OPENROUTER_API_KEY) {
        missing.push("GEMINI_API_KEY or OPENROUTER_API_KEY");
    }

    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
    }

    if (!getPrimaryFrontendOrigin()) {
        throw new Error("FRONTEND_URL or CORS_ORIGIN must include a non-localhost frontend origin");
    }
}

main().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});
