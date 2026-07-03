// ============================================================================
// StackPilot Browser SDK
// ============================================================================

export const DEFAULT_ENDPOINT =
  "https://stackpilot-oiys.onrender.com/api/v1/logs";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type LoggerConfig = {
  /** Project key from the StackPilot dashboard. */
  projectKey: string;
  /** Log ingest endpoint. Defaults to the hosted StackPilot API. */
  endpoint?: string;
  /** Set `false` to disable without removing SDK code. Default: `true`. */
  enabled?: boolean;
  /** Print SDK warnings to the browser console. Default: `false`. */
  debug?: boolean;
  /**
   * Sample rate between 0 and 1.
   * `1` = capture every error (default).
   * `0.1` = capture ~10 % of errors.
   */
  sampleRate?: number;
};

export type ErrorPayload = {
  projectKey: string;
  message: string;
  stack?: string;
  route: string;
  timestamp: string;
};

export type StackPilotErrorInput = unknown;

/** Returned by `init` / `initLogger` — call it to tear down listeners. */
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
      stack: error.stack
        ? truncate(error.stack, MAX_STACK_LENGTH)
        : undefined,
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
// Singleton state (one set of listeners per page)
// ---------------------------------------------------------------------------

type State = {
  config: (LoggerConfig & { endpoint: string }) | null;
  prevOnError: OnErrorEventHandler | null;
  rejectionHandler: ((e: PromiseRejectionEvent) => void) | null;
};

const state: State = {
  config: null,
  prevOnError: null,
  rejectionHandler: null,
};

const warn = (msg: string) => {
  if (state.config?.debug && typeof console !== "undefined") {
    console.warn(`[StackPilot] ${msg}`);
  }
};

const shouldSample = (): boolean => {
  const rate = state.config?.sampleRate ?? 1;
  return Math.random() < rate;
};

const isReady = (): boolean => {
  const cfg = state.config;
  if (!cfg || cfg.enabled === false) return false;
  if (!cfg.projectKey.trim()) { warn("Missing projectKey."); return false; }
  if (!cfg.endpoint.trim()) { warn("Missing endpoint."); return false; }
  return true;
};

const sendLog = async (payload: ErrorPayload): Promise<void> => {
  if (!isReady()) return;
  try {
    const res = await fetch(state.config!.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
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
 * Manually capture any error or value and send it to StackPilot.
 *
 * ```ts
 * import { capture } from "stackpilot-sdk-satej";
 * capture(new Error("Something went wrong"));
 * ```
 */
export const capture = async (error: StackPilotErrorInput): Promise<void> => {
  if (!isReady() || !shouldSample()) return;
  const { message, stack } = toErrorDetails(error);
  await sendLog({
    projectKey: state.config!.projectKey.trim(),
    message,
    stack,
    route: typeof window !== "undefined" ? window.location.href : "",
    timestamp: new Date().toISOString(),
  });
};

/**
 * One-liner setup.
 *
 * ```ts
 * import { init } from "stackpilot-sdk-satej";
 * init("YOUR_PROJECT_KEY");
 * ```
 *
 * Returns a cleanup function that removes all listeners.
 */
export const init = (
  projectKey: string,
  options?: Omit<LoggerConfig, "projectKey">,
): CleanupFn => {
  return initLogger({ projectKey, ...options });
};

/**
 * Full-options setup. Prefer `init` for the common case.
 */
export const initLogger = (options: LoggerConfig): CleanupFn => {
  state.config = {
    ...options,
    endpoint: (options.endpoint ?? DEFAULT_ENDPOINT).trim(),
  };

  if (!isReady() || typeof window === "undefined") return resetLogger;
  // Already listening — don't double-register.
  if (state.rejectionHandler) return resetLogger;

  state.prevOnError = window.onerror;

  window.onerror = (message, source, line, column, error) => {
    capture(
      error ?? new Error(`${String(message)} at ${source ?? "?"}:${line ?? 0}:${column ?? 0}`),
    );
    return typeof state.prevOnError === "function"
      ? state.prevOnError(message, source, line, column, error)
      : false;
  };

  state.rejectionHandler = (event) => capture(event.reason);
  window.addEventListener("unhandledrejection", state.rejectionHandler);

  return resetLogger;
};

/**
 * Tear down all listeners and clear configuration.
 */
export const resetLogger = (): void => {
  state.config = null;
  if (typeof window === "undefined") return;
  window.onerror = state.prevOnError;
  state.prevOnError = null;
  if (state.rejectionHandler) {
    window.removeEventListener("unhandledrejection", state.rejectionHandler);
    state.rejectionHandler = null;
  }
};

// ---------------------------------------------------------------------------
// Backward-compatible aliases
// ---------------------------------------------------------------------------

/** @deprecated Use `capture` instead. */
export const captureError = capture;
/** @deprecated Use `capture` instead. */
export const logError = capture;

// ---------------------------------------------------------------------------
// Auto-init from <script> tag:
//   <script src="..." data-project-key="..." data-endpoint="..." data-debug="true">
// ---------------------------------------------------------------------------
if (typeof document !== "undefined" && document.currentScript) {
  const script = document.currentScript as HTMLScriptElement;
  const key = script.getAttribute("data-project-key");
  if (key) {
    init(key, {
      endpoint: script.getAttribute("data-endpoint") ?? undefined,
      debug: script.getAttribute("data-debug") === "true",
    });
  }
}
