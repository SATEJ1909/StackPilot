// ============================================================================
// StackPilot Node.js Backend SDK
// Compatible with: Express, Fastify, Hapi, Koa, plain Node.js
// Requires: Node 18+ (uses globalThis.fetch)
// ============================================================================

export const DEFAULT_ENDPOINT =
  "https://stackpilot-oiys.onrender.com/api/v1/logs";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type NodeConfig = {
  /** Project key from the StackPilot dashboard. */
  projectKey: string;
  /** Log ingest endpoint. Defaults to the hosted StackPilot API. */
  endpoint?: string;
  /** Set `false` to disable without removing SDK code. Default: `true`. */
  enabled?: boolean;
  /** Print SDK warnings to stderr. Default: `false`. */
  debug?: boolean;
  /**
   * Node environment label attached to every log.
   * Defaults to `process.env.NODE_ENV ?? "production"`.
   */
  environment?: string;
};

export type ErrorPayload = {
  projectKey: string;
  message: string;
  stack?: string;
  route: string;
  timestamp: string;
  environment?: string;
};

export type StackPilotErrorInput = unknown;
export type CleanupFn = () => void;

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const MAX_MESSAGE_LENGTH = 2_000;
const MAX_STACK_LENGTH = 20_000;

const truncate = (s: string, max: number) =>
  s.length <= max ? s : `${s.slice(0, max - 3)}...`;

const toErrorDetails = (
  error: StackPilotErrorInput,
): { message: string; stack?: string } => {
  if (error instanceof Error) {
    return {
      message: truncate(error.message || "Unknown error", MAX_MESSAGE_LENGTH),
      stack: error.stack ? truncate(error.stack, MAX_STACK_LENGTH) : undefined,
    };
  }
  if (typeof error === "string") {
    return { message: truncate(error || "Unknown error", MAX_MESSAGE_LENGTH) };
  }
  try {
    return { message: truncate(JSON.stringify(error), MAX_MESSAGE_LENGTH) };
  } catch {
    return { message: "Unknown error" };
  }
};

// ---------------------------------------------------------------------------
// Singleton config
// ---------------------------------------------------------------------------

type ResolvedConfig = NodeConfig & { endpoint: string };

let _config: ResolvedConfig | null = null;

const warn = (msg: string) => {
  if (_config?.debug) {
    process.stderr.write(`[StackPilot] ${msg}\n`);
  }
};

const isReady = (cfg: ResolvedConfig | null = _config): cfg is ResolvedConfig => {
  if (!cfg || cfg.enabled === false) return false;
  if (!cfg.projectKey.trim()) { warn("Missing projectKey."); return false; }
  if (!cfg.endpoint.trim()) { warn("Missing endpoint."); return false; }
  return true;
};

// ---------------------------------------------------------------------------
// Core send
// ---------------------------------------------------------------------------

const sendLog = async (
  payload: ErrorPayload,
  cfg: ResolvedConfig,
): Promise<void> => {
  try {
    const res = await fetch(cfg.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) warn(`Send failed — HTTP ${res.status} ${res.statusText}`);
  } catch (e) {
    warn(e instanceof Error ? e.message : "Failed to send log.");
  }
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Configure the SDK once at application startup.
 *
 * ```ts
 * import { init } from "stackpilot-sdk-satej/node";
 * init("YOUR_PROJECT_KEY");
 * ```
 *
 * Returns a cleanup function that removes global listeners.
 */
export const init = (
  projectKey: string,
  options?: Omit<NodeConfig, "projectKey">,
): CleanupFn => {
  _config = {
    projectKey,
    endpoint: (options?.endpoint ?? DEFAULT_ENDPOINT).trim(),
    enabled: options?.enabled,
    debug: options?.debug,
    environment:
      options?.environment ?? process.env["NODE_ENV"] ?? "production",
  };

  if (!isReady()) return () => { _config = null; };

  const uncaughtHandler = (error: Error) => {
    captureError(error).finally(() => process.exit(1));
  };
  const rejectionHandler = (reason: unknown) => captureError(reason);

  process.on("uncaughtException", uncaughtHandler);
  process.on("unhandledRejection", rejectionHandler);

  return () => {
    _config = null;
    process.off("uncaughtException", uncaughtHandler);
    process.off("unhandledRejection", rejectionHandler);
  };
};

/**
 * Manually capture any error or value and send it to StackPilot.
 *
 * ```ts
 * import { captureError } from "stackpilot-sdk-satej/node";
 *
 * try { ... } catch (err) { captureError(err); }
 * ```
 *
 * Optionally pass `overrides` to use different config for a single event.
 */
export const captureError = async (
  error: StackPilotErrorInput,
  overrides?: Partial<NodeConfig>,
): Promise<void> => {
  const cfg: ResolvedConfig | null = overrides
    ? {
        ...(_config ?? {
          projectKey: "",
          endpoint: DEFAULT_ENDPOINT,
        }),
        ...overrides,
        endpoint: (overrides.endpoint ?? _config?.endpoint ?? DEFAULT_ENDPOINT).trim(),
      }
    : _config;

  if (!isReady(cfg)) return;

  const { message, stack } = toErrorDetails(error);
  await sendLog(
    {
      projectKey: cfg.projectKey.trim(),
      message,
      stack,
      route: "",
      timestamp: new Date().toISOString(),
      environment: cfg.environment,
    },
    cfg,
  );
};

// ===========================================================================
// Framework Middlewares
// ===========================================================================

// ---------------------------------------------------------------------------
// Express  (error-handling middleware — 4-arg signature)
// ---------------------------------------------------------------------------

/**
 * Express error-handling middleware. Register **after** all other middleware.
 *
 * ```ts
 * import express from "express";
 * import { init, expressMiddleware } from "stackpilot-sdk-satej/node";
 *
 * init("YOUR_PROJECT_KEY");
 * const app = express();
 * // ... routes ...
 * app.use(expressMiddleware());
 * ```
 */
export const expressMiddleware = (options?: Partial<NodeConfig>) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (err: unknown, req: any, res: any, next: any) => {
    const route: string =
      (req as { originalUrl?: string }).originalUrl ?? req.url ?? "";
    const cfg: ResolvedConfig | null = options
      ? {
          ...(_config ?? { projectKey: "", endpoint: DEFAULT_ENDPOINT }),
          ...options,
          endpoint: (options.endpoint ?? _config?.endpoint ?? DEFAULT_ENDPOINT).trim(),
        }
      : _config;

    if (isReady(cfg)) {
      const { message, stack } = toErrorDetails(err);
      sendLog(
        {
          projectKey: cfg.projectKey.trim(),
          message,
          stack,
          route,
          timestamp: new Date().toISOString(),
          environment: cfg.environment,
        },
        cfg,
      ).catch(() => {});
    }

    next(err);
  };
};

// ---------------------------------------------------------------------------
// Fastify  (onError hook as a plugin)
// ---------------------------------------------------------------------------

/**
 * Fastify plugin. Register with `fastify.register`.
 *
 * ```ts
 * import Fastify from "fastify";
 * import { fastifyPlugin } from "stackpilot-sdk-satej/node";
 *
 * const fastify = Fastify();
 * fastify.register(fastifyPlugin, { projectKey: "YOUR_PROJECT_KEY" });
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const _fastifyPluginFn = async (fastify: any, opts: Partial<NodeConfig> & { projectKey?: string }) => {
  const cfg: ResolvedConfig = {
    ...(_config ?? { projectKey: "", endpoint: DEFAULT_ENDPOINT }),
    ...opts,
    endpoint: (opts.endpoint ?? _config?.endpoint ?? DEFAULT_ENDPOINT).trim(),
  };

  fastify.addHook(
    "onError",
    async (request: { url?: string }, _reply: unknown, error: unknown) => {
      if (!isReady(cfg)) return;
      const { message, stack } = toErrorDetails(error);
      await sendLog(
        {
          projectKey: cfg.projectKey.trim(),
          message,
          stack,
          route: (request as { url?: string }).url ?? "",
          timestamp: new Date().toISOString(),
          environment: cfg.environment,
        },
        cfg,
      );
    },
  );
};

// Fastify requires plugins to expose a `fastify-plugin` symbol or name.
// Cast to `any` only for this metadata assignment.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(_fastifyPluginFn as any)[Symbol.for("skip-override")] = true;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(_fastifyPluginFn as any)[Symbol.for("fastify.display-name")] = "stackpilot";

export const fastifyPlugin = _fastifyPluginFn;

// ---------------------------------------------------------------------------
// Hapi  (plugin object)
// ---------------------------------------------------------------------------

/**
 * Hapi plugin. Register with `server.register`.
 *
 * ```ts
 * import Hapi from "@hapi/hapi";
 * import { hapiPlugin } from "stackpilot-sdk-satej/node";
 *
 * const server = Hapi.server({ port: 3000 });
 * await server.register({ plugin: hapiPlugin, options: { projectKey: "YOUR_PROJECT_KEY" } });
 * ```
 */
export const hapiPlugin = {
  name: "stackpilot",
  version: "1.0.0",
  register(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    server: any,
    opts: Partial<NodeConfig>,
  ) {
    const cfg: ResolvedConfig = {
      ...(_config ?? { projectKey: "", endpoint: DEFAULT_ENDPOINT }),
      ...opts,
      endpoint: (opts.endpoint ?? _config?.endpoint ?? DEFAULT_ENDPOINT).trim(),
    };

    server.ext(
      "onPreResponse",
      (request: { response?: unknown; url?: { pathname?: string } }, h: { continue: unknown }) => {
        const response = request.response as
          | { isBoom?: boolean; output?: { statusCode?: number }; message?: string; stack?: string }
          | undefined;

        if (response?.isBoom && isReady(cfg)) {
          const route = request.url?.pathname ?? "";
          const { message, stack } = toErrorDetails(response);
          sendLog(
            {
              projectKey: cfg.projectKey.trim(),
              message,
              stack,
              route,
              timestamp: new Date().toISOString(),
              environment: cfg.environment,
            },
            cfg,
          ).catch(() => {});
        }

        return h.continue;
      },
    );
  },
};

// ---------------------------------------------------------------------------
// Koa  (middleware)
// ---------------------------------------------------------------------------

/**
 * Koa middleware. Use near the top of your middleware stack.
 *
 * ```ts
 * import Koa from "koa";
 * import { init, koaMiddleware } from "stackpilot-sdk-satej/node";
 *
 * init("YOUR_PROJECT_KEY");
 * const app = new Koa();
 * app.use(koaMiddleware());
 * ```
 */
export const koaMiddleware = (options?: Partial<NodeConfig>) => {
  return async (ctx: { url?: string; path?: string }, next: () => Promise<void>) => {
    const cfg: ResolvedConfig | null = options
      ? {
          ...(_config ?? { projectKey: "", endpoint: DEFAULT_ENDPOINT }),
          ...options,
          endpoint: (options.endpoint ?? _config?.endpoint ?? DEFAULT_ENDPOINT).trim(),
        }
      : _config;

    try {
      await next();
    } catch (err) {
      if (isReady(cfg)) {
        const { message, stack } = toErrorDetails(err);
        sendLog(
          {
            projectKey: cfg!.projectKey.trim(),
            message,
            stack,
            route: ctx.url ?? ctx.path ?? "",
            timestamp: new Date().toISOString(),
            environment: cfg!.environment,
          },
          cfg!,
        ).catch(() => {});
      }
      throw err;
    }
  };
};
