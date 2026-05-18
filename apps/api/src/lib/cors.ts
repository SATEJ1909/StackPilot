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
  const frontendOrigins = splitOrigins(process.env.FRONTEND_URL).filter(
    (item) => item !== "*",
  );

  return frontendOrigins[0];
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
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  };
};
