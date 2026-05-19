import crypto from "crypto";
import { redisGet, redisSetEx } from "../../lib/ioredis.js";

type AnalysisResult = {
  type: "frontend" | "backend" | "fullstack";
  reasoning: string;
  cause: string;
  fix: string[];
  severity: "low" | "medium" | "high";
};

const MODELS = [
  "google/gemini-2.0-flash-001",      // Cutting edge, best at JSON
  "deepseek/deepseek-chat",            // DeepSeek-V3 is excellent for logic
  "qwen/qwen-2.5-72b-instruct", 
  "openrouter/auto"                    // Let OpenRouter decide if others fail
];

const MODEL_TIMEOUT_MS = 20_000;

const SYSTEM_PROMPT = `
You are a Senior SRE and Full-Stack Engineer.
Analyze the error provided and return a root-cause analysis in STRICT JSON.

Required JSON Schema:
{
  "type": "frontend" | "backend" | "fullstack",
  "reasoning": "Technical explanation of the error flow",
  "cause": "The specific breaking point (e.g., 'API returned 404', 'null pointer in useEffect')",
  "fix": ["Step-by-step technical fix 1", "Step-by-step technical fix 2"],
  "severity": "low" | "medium" | "high"
}

Constraints:
- No conversational filler.
- No markdown code blocks.
- Focus on architectural failure points.
`;

const parseModelResponse = (raw: string) => {
  try {
    // Some models still wrap in markdown even when told not to
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    return match ? JSON.parse(match[0]) : null;
  } catch (e) {
    return null;
  }
};

const normalizeAnalysis = (data: any): AnalysisResult | null => {
  if (!data || typeof data !== "object") {
    return null;
  }

  const type = ["frontend", "backend", "fullstack"].includes(data.type)
    ? data.type
    : "fullstack";
  const severity = ["low", "medium", "high"].includes(data.severity)
    ? data.severity
    : "medium";
  const fix = Array.isArray(data.fix)
    ? data.fix
    : typeof data.fix === "string"
      ? [data.fix]
      : [];

  if (
    typeof data.reasoning !== "string" ||
    typeof data.cause !== "string" ||
    fix.length === 0
  ) {
    return null;
  }

  return {
    type,
    reasoning: data.reasoning,
    cause: data.cause,
    fix: fix.map(String),
    severity,
  };
};

const readResponseBody = async (response: Response) => {
  try {
    return await response.text();
  } catch {
    return "<failed to read response body>";
  }
};

const buildRequestBody = (
  model: string,
  data: { message: string; stack?: string; route?: string },
  useJsonMode: boolean,
) => {
  const body: Record<string, unknown> = {
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Route: ${data.route || "/"}\nError: ${data.message}\nStack: ${data.stack || "N/A"}`,
      },
    ],
    temperature: 0.1,
    max_tokens: 700,
  };

  if (useJsonMode) {
    body.response_format = { type: "json_object" };
  }

  return body;
};

export const analyzeError = async (data: {
  message: string;
  stack?: string;
  route?: string;
}) => {
  const { message, stack, route } = data;

  if (!process.env.OPENROUTER_API_KEY) {
    console.error("[AI] OPENROUTER_API_KEY is not configured");
    return buildFallback(data, "OPENROUTER_API_KEY is not configured");
  }

  // Cache Logic
  const cacheKeyInput = `route:${route || ""}|msg:${message}|stack:${stack || ""}`;
  const cacheHash = crypto.createHash("sha256").update(cacheKeyInput).digest("hex");
  const cacheKey = `ai-cache:${cacheHash}`;

  try {
    const cachedResponse = await redisGet(cacheKey);
    if (cachedResponse) {
      console.log(`[AI Cache] Hit for ${cacheHash.substring(0, 8)}`);
      return JSON.parse(cachedResponse);
    }
  } catch (err) {
    console.error("[AI Cache] Error reading from Redis", err);
  }

  const failures: string[] = [];

  for (const model of MODELS) {
    for (const useJsonMode of [true, false]) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), MODEL_TIMEOUT_MS);

      try {
        console.log(`[AI] Querying model: ${model} jsonMode=${useJsonMode}`);

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "X-Title": "Error Analyzer Service",
          },
          body: JSON.stringify(buildRequestBody(model, data, useJsonMode)),
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const body = await readResponseBody(response);
          const failure = `${model} jsonMode=${useJsonMode} HTTP ${response.status}: ${body.substring(0, 500)}`;
          failures.push(failure);
          console.error(`[AI] ${failure}`);
          continue;
        }

        const result = await response.json();
        const raw = result?.choices?.[0]?.message?.content;

        if (!raw) {
          const failure = `${model} jsonMode=${useJsonMode} returned no message content`;
          failures.push(failure);
          console.error(`[AI] ${failure}`);
          continue;
        }

        const parsed = normalizeAnalysis(parseModelResponse(raw));
        if (parsed) {
          try {
            const cached = await redisSetEx(cacheKey, 7 * 24 * 60 * 60, JSON.stringify(parsed));
            if (cached) {
              console.log(`[AI Cache] Saved for ${cacheHash.substring(0, 8)}`);
            }
          } catch (err) {
            console.error("[AI Cache] Error writing to Redis", err);
          }
          return parsed;
        }

        const failure = `${model} jsonMode=${useJsonMode} returned invalid analysis shape: ${String(raw).substring(0, 500)}`;
        failures.push(failure);
        console.error(`[AI] ${failure}`);
      } catch (err: any) {
        clearTimeout(timeoutId);
        const reason = err?.name === "AbortError"
          ? `timed out after ${MODEL_TIMEOUT_MS}ms`
          : err?.message || "unknown error";
        const failure = `${model} jsonMode=${useJsonMode} ${reason}`;
        failures.push(failure);
        console.error(`[AI] ${failure}`);
        continue;
      }
    }
  }

  console.error("[AI] All models failed", failures);
  return buildFallback(data, "Multiple AI models failed to provide a valid diagnosis.");
};

const buildFallback = (
  data: { message: string },
  cause: string,
): AnalysisResult => {
  return {
    type: "fullstack",
    reasoning: "Automated analysis reached end of retry chain.",
    cause,
    fix: ["Manually inspect logs for: " + data.message.substring(0, 50)],
    severity: "medium"
  };
};
