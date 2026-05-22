import crypto from "crypto";
import { redisGet, redisSetEx } from "../../lib/ioredis.js";
import { callModel } from "../../lib/geminiClient.js";

// --------------------------------------------------------------------------
// Types
// --------------------------------------------------------------------------

export type AnalysisResult = {
  type: "frontend" | "backend" | "fullstack";
  reasoning: string;
  cause: string;
  fix: string[];
  severity: "low" | "medium" | "high";
};

// --------------------------------------------------------------------------
// Prompts
// --------------------------------------------------------------------------

const SYSTEM_PROMPT = `You are a Senior SRE and Full-Stack Engineer.
Analyze the provided error and return a root-cause analysis as STRICT JSON.

Required JSON schema (return ONLY this, no other text or markdown):
{
  "type": "frontend" | "backend" | "fullstack",
  "reasoning": "Technical explanation of the full error flow",
  "cause": "The exact breaking point (e.g., 'Null pointer in useEffect on mount', 'DB query returned 0 rows unexpectedly')",
  "fix": ["Concrete step-by-step fix 1", "Concrete step-by-step fix 2"],
  "severity": "low" | "medium" | "high"
}

Rules:
- Return ONLY valid JSON — no markdown fences, no prose, no explanation.
- "fix" must be an array with at least one actionable string.
- Focus on architectural failure points, not generic advice.
- Severity: high = data loss / outage, medium = degraded functionality, low = cosmetic / minor.`;

// --------------------------------------------------------------------------
// Response parsing & validation
// --------------------------------------------------------------------------

const parseModelResponse = (raw: string): unknown => {
  try {
    // Strip markdown code fences that some models add despite instructions
    const cleaned = raw.replace(/```json\s*|```\s*/g, "").trim();
    // Extract first {...} block in case the model adds preamble
    const match = cleaned.match(/\{[\s\S]*\}/);
    return match ? JSON.parse(match[0]) : null;
  } catch {
    return null;
  }
};

const normalizeAnalysis = (data: unknown): AnalysisResult | null => {
  if (!data || typeof data !== "object") return null;

  const d = data as Record<string, unknown>;

  const type = (["frontend", "backend", "fullstack"] as const).includes(
    d.type as any,
  )
    ? (d.type as AnalysisResult["type"])
    : "fullstack";

  const severity = (["low", "medium", "high"] as const).includes(
    d.severity as any,
  )
    ? (d.severity as AnalysisResult["severity"])
    : "medium";

  const rawFix = d.fix;
  const fix: string[] = Array.isArray(rawFix)
    ? rawFix.map(String)
    : typeof rawFix === "string"
      ? [rawFix]
      : [];

  if (
    typeof d.reasoning !== "string" ||
    typeof d.cause !== "string" ||
    fix.length === 0
  ) {
    return null;
  }

  return {
    type,
    reasoning: d.reasoning,
    cause: d.cause,
    fix,
    severity,
  };
};

// --------------------------------------------------------------------------
// Cache helpers
// --------------------------------------------------------------------------

const AI_CACHE_TTL_SECONDS = 7 * 24 * 60 * 60; // 1 week

const getCacheKey = (data: { message: string; stack?: string; route?: string }) => {
  const input = `route:${data.route ?? ""}|msg:${data.message}|stack:${data.stack ?? ""}`;
  const hash = crypto.createHash("sha256").update(input).digest("hex");
  return { key: `ai-cache:${hash}`, hash };
};

// --------------------------------------------------------------------------
// Main export
// --------------------------------------------------------------------------

const MODEL_TIMEOUT_MS = 30_000; // 30 s overall budget for all model attempts

/**
 * analyzeError — runs AI root-cause analysis on an error event.
 *
 * Flow:
 *  1. Check Redis cache (keyed by route + message + stack hash).
 *  2. Call callModel() which tries Gemini first, then OpenRouter.
 *  3. Parse + validate the JSON response.
 *  4. Cache the result and return it.
 *  5. On any failure, return a structured fallback so callers never throw.
 */
export const analyzeError = async (data: {
  message: string;
  stack?: string;
  route?: string;
}): Promise<AnalysisResult> => {
  const { message, stack, route } = data;

  if (
    !process.env.GEMINI_API_KEY &&
    !process.env.GROK_API_KEY &&
    !process.env.OPENROUTER_API_KEY
  ) {
    console.error("[AI] No AI API key configured — returning fallback");
    return buildFallback(data, "No AI API key configured (GEMINI_API_KEY, GROK_API_KEY, or OPENROUTER_API_KEY)");
  }

  // --- Cache check ---
  const { key: cacheKey, hash: cacheHash } = getCacheKey(data);

  try {
    const cached = await redisGet(cacheKey);
    if (cached) {
      console.log(`[AI Cache] Hit for ${cacheHash.substring(0, 8)}`);
      return JSON.parse(cached) as AnalysisResult;
    }
  } catch (err) {
    console.error("[AI Cache] Redis read error:", err);
  }

  // --- Call AI ---
  const userPrompt = [
    `Route: ${route || "/"}`,
    `Error: ${message}`,
    `Stack: ${stack || "N/A"}`,
  ].join("\n");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
    console.warn(`[AI] Global timeout fired after ${MODEL_TIMEOUT_MS}ms`);
  }, MODEL_TIMEOUT_MS);

  try {
    const { content, provider, usedKey } = await callModel(
      SYSTEM_PROMPT,
      userPrompt,
      { signal: controller.signal },
    );

    clearTimeout(timeoutId);
    console.log(`[AI] Response received via ${provider} (${usedKey})`);

    const parsed = normalizeAnalysis(parseModelResponse(content));

    if (parsed) {
      // Cache for future identical errors
      try {
        const stored = await redisSetEx(
          cacheKey,
          AI_CACHE_TTL_SECONDS,
          JSON.stringify(parsed),
        );
        if (stored) {
          console.log(`[AI Cache] Stored result for ${cacheHash.substring(0, 8)}`);
        }
      } catch (err) {
        console.error("[AI Cache] Redis write error:", err);
      }

      return parsed;
    }

    // The model responded but the JSON was malformed / missing required fields
    console.error(
      `[AI] Response failed schema validation. Raw content (first 400 chars): ${content.substring(0, 400)}`,
    );
    return buildFallback(data, "AI returned a response that did not match the expected JSON schema.");
  } catch (err: any) {
    clearTimeout(timeoutId);
    const reason =
      err?.name === "AbortError"
        ? `Global timeout exceeded (${MODEL_TIMEOUT_MS}ms)`
        : err?.message ?? "Unknown error";
    console.error(`[AI] Analysis failed: ${reason}`);
    return buildFallback(data, reason);
  }
};

// --------------------------------------------------------------------------
// Fallback (never throws — safe for background jobs)
// --------------------------------------------------------------------------

const buildFallback = (
  data: { message: string },
  cause: string,
): AnalysisResult => ({
  type: "fullstack",
  reasoning: "Automated analysis reached end of retry chain without a valid response.",
  cause,
  fix: [
    `Manually inspect server logs for: "${data.message.substring(0, 80)}"`,
    "Check AI provider status and API key validity.",
  ],
  severity: "medium",
});
