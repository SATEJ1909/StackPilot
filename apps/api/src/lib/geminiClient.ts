/**
 * geminiClient.ts
 *
 * Unified AI model caller.
 *  1. Tries Google Gemini directly via REST (v1beta) when GEMINI_API_KEY is set.
 *  2. Falls back to OpenRouter (or Grok) models when Gemini is unavailable or fails.
 *
 * Returns a standardised { content: string, provider, usedKey } so callers
 * never have to parse provider-specific response shapes.
 */

export type CallModelOptions = {
  signal?: AbortSignal | null;
};

export type ModelResult = {
  content: string;
  usedKey: string;
  provider: "gemini" | "openrouter";
};

// --------------------------------------------------------------------------
// Gemini REST API (v1beta)
// --------------------------------------------------------------------------

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

/**
 * Stable Gemini models to try in order.
 * gemini-2.0-flash is fast and has excellent JSON adherence.
 */
const GEMINI_MODELS = [
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-pro",
];

const callGemini = async (
  modelId: string,
  systemPrompt: string,
  userPrompt: string,
  useJsonMode: boolean,
  options: CallModelOptions = {},
): Promise<string> => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY not set");

  const endpoint = `${GEMINI_BASE}/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(key)}`;

  const body: Record<string, unknown> = {
    // system_instruction is the correct Gemini v1beta field name
    system_instruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 800,
      ...(useJsonMode ? { responseMimeType: "application/json" } : {}),
    },
  };

  const response = await fetch(endpoint, {
    method: "POST",
    signal: options.signal ?? undefined,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `Gemini/${modelId} HTTP ${response.status}: ${text.substring(0, 400)}`,
    );
  }

  const result = await response.json();
  const text: string | undefined =
    result?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    const finishReason = result?.candidates?.[0]?.finishReason ?? "unknown";
    throw new Error(
      `Gemini/${modelId} returned no text (finishReason: ${finishReason})`,
    );
  }

  return text;
};

// --------------------------------------------------------------------------
// OpenRouter / Grok fallback (OpenAI-compatible endpoint)
// --------------------------------------------------------------------------

const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

/**
 * OpenRouter models to try in order.
 * These are only used when Gemini is unavailable or has exhausted retries.
 */
const OPENROUTER_MODELS = [
  "deepseek/deepseek-chat",        // DeepSeek-V3 — excellent reasoning
  "qwen/qwen-2.5-72b-instruct",   // Strong JSON adherence
  "openrouter/auto",               // Let OpenRouter route to best available
];

const callOpenRouterModel = async (
  model: string,
  systemPrompt: string,
  userPrompt: string,
  useJsonMode: boolean,
  options: CallModelOptions = {},
): Promise<string> => {
  const key = process.env.OPENROUTER_API_KEY || process.env.GROK_API_KEY;
  if (!key) throw new Error("No OpenRouter or Grok API key configured");

  const body: Record<string, unknown> = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.1,
    max_tokens: 800,
    ...(useJsonMode ? { response_format: { type: "json_object" } } : {}),
  };

  const response = await fetch(OPENROUTER_ENDPOINT, {
    method: "POST",
    signal: options.signal ?? undefined,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
      "X-Title": "StackPilot Error Analyzer",
      "HTTP-Referer": "https://stackpilot-oiys.onrender.com",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `OpenRouter/${model} HTTP ${response.status}: ${text.substring(0, 400)}`,
    );
  }

  const result = await response.json();
  const text: string | undefined =
    result?.choices?.[0]?.message?.content;

  if (!text) {
    throw new Error(`OpenRouter/${model} returned no content`);
  }

  return text;
};

// --------------------------------------------------------------------------
// Unified entry point used by ai.service.ts
// --------------------------------------------------------------------------

/**
 * callModel — tries Gemini first, then OpenRouter as fallback.
 *
 * Each provider is tried with JSON mode ON first (higher reliability),
 * then again with JSON mode OFF (for models that don't support it).
 *
 * @throws when ALL providers and models are exhausted.
 */
export const callModel = async (
  systemPrompt: string,
  userPrompt: string,
  options: CallModelOptions = {},
): Promise<ModelResult> => {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenRouter = Boolean(
    process.env.OPENROUTER_API_KEY || process.env.GROK_API_KEY,
  );

  const failures: string[] = [];

  // --- Primary: Google Gemini (direct REST) ---
  if (hasGemini) {
    for (const model of GEMINI_MODELS) {
      for (const useJsonMode of [true, false]) {
        // Don't attempt if the abort signal has already fired
        if (options.signal?.aborted) break;

        try {
          console.log(
            `[AI] Trying Gemini/${model} jsonMode=${useJsonMode}`,
          );
          const content = await callGemini(
            model,
            systemPrompt,
            userPrompt,
            useJsonMode,
            options,
          );
          console.log(`[AI] ✓ Gemini/${model} jsonMode=${useJsonMode} succeeded`);
          return { content, usedKey: "GEMINI_API_KEY", provider: "gemini" };
        } catch (err: any) {
          if (err?.name === "AbortError") {
            failures.push(`Gemini/${model} jsonMode=${useJsonMode}: timed out`);
            console.warn(`[AI] Gemini/${model} timed out — aborting remaining attempts`);
            // Propagate abort so outer timeout is respected
            break;
          }
          const reason = err?.message ?? "unknown error";
          failures.push(`Gemini/${model} jsonMode=${useJsonMode}: ${reason}`);
          console.warn(`[AI] Gemini/${model} failed: ${reason}`);
        }
      }
    }
  }

  // --- Fallback: OpenRouter ---
  if (hasOpenRouter) {
    for (const model of OPENROUTER_MODELS) {
      for (const useJsonMode of [true, false]) {
        if (options.signal?.aborted) break;

        try {
          console.log(
            `[AI] Trying OpenRouter/${model} jsonMode=${useJsonMode}`,
          );
          const content = await callOpenRouterModel(
            model,
            systemPrompt,
            userPrompt,
            useJsonMode,
            options,
          );
          const keyName = process.env.OPENROUTER_API_KEY
            ? "OPENROUTER_API_KEY"
            : "GROK_API_KEY";
          console.log(`[AI] ✓ OpenRouter/${model} jsonMode=${useJsonMode} succeeded`);
          return { content, usedKey: keyName, provider: "openrouter" };
        } catch (err: any) {
          if (err?.name === "AbortError") {
            failures.push(`OpenRouter/${model} jsonMode=${useJsonMode}: timed out`);
            break;
          }
          const reason = err?.message ?? "unknown error";
          failures.push(`OpenRouter/${model} jsonMode=${useJsonMode}: ${reason}`);
          console.warn(`[AI] OpenRouter/${model} failed: ${reason}`);
        }
      }
    }
  }

  throw new Error(
    `[AI] All providers exhausted:\n${failures.map((f) => `  • ${f}`).join("\n")}`,
  );
};

export default callModel;
