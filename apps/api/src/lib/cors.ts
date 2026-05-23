import type { CorsOptions } from "cors";

const splitOrigins = (value: string | undefined) => {
  if (!value) {
    return [];
  }

  return value
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);
};

const isLocalhostOrigin = (origin: string) => {
  try {
    const hostname = new URL(origin).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  } catch {
    return false;
  }
};

export const configuredOrigins = () => {
  return Array.from(
    new Set([
      ...splitOrigins(process.env.CORS_ORIGIN),
      ...splitOrigins(process.env.FRONTEND_URL),
    ]),
  );
};

export const isAllowedOrigin = (origin: string | undefined) => {
  if (!origin) {
    return false;
  }

  const allowedOrigins = configuredOrigins().filter((item) => item !== "*");
  return allowedOrigins.includes(origin.trim().replace(/\/$/, ""));
};

export const getPrimaryFrontendOrigin = () => {
  const frontendOrigins = [
    ...splitOrigins(process.env.FRONTEND_URL),
    ...splitOrigins(process.env.CORS_ORIGIN),
  ].filter((item) => item !== "*");

  const preferredOrigin =
    process.env.NODE_ENV === "production"
      ? frontendOrigins.find((origin) => !isLocalhostOrigin(origin))
      : frontendOrigins[0];

  return preferredOrigin;
};

export const createCorsOptions = (): CorsOptions => {
  const allowedOrigins = configuredOrigins();
  const allowAnyOrigin = allowedOrigins.length === 0 || allowedOrigins.includes("*");

  return {
    origin(origin, callback) {
      if (!origin || allowAnyOrigin) {
        callback(null, true);
        return;
      }

      const normalizedOrigin = origin.replace(/\/$/, "");

      if (allowedOrigins.includes(normalizedOrigin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  };
};

/**
 * Open CORS policy for the public SDK ingest endpoint (/api/v1/logs POST).
 * Any origin is allowed because this endpoint is called by the StackPilot SDK
 * installed in third-party apps — just like Sentry or Datadog SDKs.
 * Security is enforced instead via projectKey validation + rate limiting.
 */
export const createOpenCorsOptions = (): CorsOptions => ({
  origin: "*",
  credentials: false,
  methods: ["POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
  maxAge: 86400,
});
