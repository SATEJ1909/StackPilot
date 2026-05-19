import rateLimit from "express-rate-limit";
import RedisStore, { type RedisReply } from "rate-limit-redis";
import { rateLimitRedisConnection } from "../lib/ioredis.js";

const createMemoryRateLimiter = (windowMs: number, max: number, message: string) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    message: {
      error: message,
    },
  });

const createRedisStore = async (prefix: string) => {
  if (!rateLimitRedisConnection) {
    return null;
  }

  try {
    if (rateLimitRedisConnection.status !== "ready") {
      await rateLimitRedisConnection.connect();
    }

    await rateLimitRedisConnection.ping();

    return new RedisStore({
      prefix,
      sendCommand: (command: string, ...args: string[]) =>
        rateLimitRedisConnection.call(command, ...args) as Promise<RedisReply>,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Redis error";
    console.warn(`[RateLimit] Redis initialization failed for ${prefix}; using memory store: ${message}`);
    return null;
  }
};

export const initializeRateLimiters = async () => {
  const globalStore = await createRedisStore("rl:global:");
  const aiAnalysisStore = await createRedisStore("rl:ai-analysis:");

  return {
    globalRateLimiter: globalStore
      ? rateLimit({
          windowMs: 15 * 60 * 1000,
          max: 100,
          standardHeaders: true,
          legacyHeaders: false,
          store: globalStore,
          passOnStoreError: true,
          message: {
            error: "Too many requests from this IP, please try again after 15 minutes",
          },
        })
      : createMemoryRateLimiter(
          15 * 60 * 1000,
          100,
          "Too many requests from this IP, please try again after 15 minutes"
        ),
    aiAnalysisRateLimiter: aiAnalysisStore
      ? rateLimit({
          windowMs: 60 * 1000,
          max: 10,
          standardHeaders: true,
          legacyHeaders: false,
          store: aiAnalysisStore,
          passOnStoreError: true,
          message: {
            error: "AI analysis rate limit exceeded. Please wait a minute.",
          },
        })
      : createMemoryRateLimiter(60 * 1000, 10, "AI analysis rate limit exceeded. Please wait a minute."),
  };
};
