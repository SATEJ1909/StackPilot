import { Redis, type RedisOptions } from "ioredis";

const REDIS_CONNECT_TIMEOUT_MS = 15_000;  // Upstash can be slower
const REDIS_COMMAND_TIMEOUT_MS = 10_000; // Increased for Upstash latency
const RATE_LIMIT_REDIS_COMMAND_TIMEOUT_MS = 30_000;
const REDIS_RETRY_DELAY_MS = 500;
const REDIS_MAX_RETRY_DELAY_MS = 5_000;
const REDIS_SOCKET_KEEPALIVE_MS = 30_000; // 30s keepalive to prevent Upstash connection drops

const rawRedisUrl = process.env.REDIS_URL?.trim().replace(/^['"]|['"]$/g, "");

const parseRedisUrl = () => {
  if (!rawRedisUrl) {
    console.warn("[Redis] REDIS_URL is not set; Redis-backed features are disabled.");
    return null;
  }

  try {
    const url = new URL(rawRedisUrl);

    if (!["redis:", "rediss:"].includes(url.protocol)) {
      console.warn(`[Redis] REDIS_URL must start with redis:// or rediss://. Received: ${url.protocol}`);
      return null;
    }

    if (url.protocol !== "rediss:") {
      console.warn("[Redis] REDIS_URL is not using TLS. Upstash and most Redis Cloud TLS databases require rediss://.");
    }

    return url;
  } catch {
    console.warn("[Redis] REDIS_URL is invalid; Redis-backed features are disabled.");
    return null;
  }
};

const redisUrl = parseRedisUrl();

const maskRedisUrl = (url: URL) => {
  const auth = url.username ? `${url.username}:***@` : "";
  return `${url.protocol}//${auth}${url.hostname}${url.port ? `:${url.port}` : ""}`;
};

const baseRedisOptions = (name: string): RedisOptions => ({
  lazyConnect: true,  // Don't connect immediately - safer startup
  enableOfflineQueue: false,  // Fail fast on connection loss instead of queueing
  connectTimeout: REDIS_CONNECT_TIMEOUT_MS,
  enableReadyCheck: false,  // Upstash compatibility
  keepAlive: REDIS_SOCKET_KEEPALIVE_MS,  // Prevent connection drops from Upstash
  tls: redisUrl?.protocol === "rediss:" ? { servername: redisUrl.hostname } : undefined,
  retryStrategy: (times) => {
    const delay = Math.min(times * REDIS_RETRY_DELAY_MS, REDIS_MAX_RETRY_DELAY_MS);

    if (times === 1 || times % 10 === 0) {
      console.warn(`[Redis:${name}] Reconnecting in ${delay}ms (attempt ${times})`);
    }

    return delay;
  },
  reconnectOnError: (error) => {
    // Retry on READONLY errors from Upstash
    if (error.message.includes("READONLY")) {
      return 2;
    }
    // Retry on authentication errors
    if (error.message.includes("NOAUTH") || error.message.includes("auth")) {
      return 1;
    }
    return false;
  },
}) as any;

const createRedisConnection = (name: string, options: RedisOptions = {}) => {
  if (!redisUrl) {
    return null;
  }

  const connection = new Redis(redisUrl.toString(), {
    ...baseRedisOptions(name),
    ...options,
  });

  console.log(`[Redis:${name}] Configured ${maskRedisUrl(redisUrl)} tls=${redisUrl.protocol === "rediss:"}`);

  connection.on("ready", () => {
    console.log(`[Redis:${name}] Connected`);
  });

  connection.on("error", (error) => {
    console.error(`[Redis:${name}] ${error.name}: ${error.message}`);
  });

  connection.on("end", () => {
    console.warn(`[Redis:${name}] Connection ended`);
  });

  return connection;
};

export const redisConnection = createRedisConnection("app", {
  commandTimeout: REDIS_COMMAND_TIMEOUT_MS,
  maxRetriesPerRequest: 2,
});

export const rateLimitRedisConnection = createRedisConnection("rate-limit", {
  commandTimeout: RATE_LIMIT_REDIS_COMMAND_TIMEOUT_MS,
  maxRetriesPerRequest: 2,
  enableOfflineQueue: true,
});

// BullMQ requires maxRetriesPerRequest: null and keepAlive
export const bullQueueRedisConnection = createRedisConnection("bullmq-queue", {
  maxRetriesPerRequest: null,
  keepAlive: REDIS_SOCKET_KEEPALIVE_MS,
} as any);

export const bullWorkerRedisConnection = createRedisConnection("bullmq-worker", {
  maxRetriesPerRequest: null,
  keepAlive: REDIS_SOCKET_KEEPALIVE_MS,
} as any);

export const isRedisReady = () => redisConnection?.status === "ready";

export const redisGet = async (key: string) => {
  if (!isRedisReady()) {
    return null;
  }

  return redisConnection!.get(key);
};

export const redisSetEx = async (key: string, seconds: number, value: string) => {
  if (!isRedisReady()) {
    return false;
  }

  await redisConnection!.setex(key, seconds, value);
  return true;
};
