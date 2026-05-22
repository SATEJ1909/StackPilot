export const validateAiConfig = () => {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasGrok = Boolean(process.env.GROK_API_KEY);
  const hasOpenrouter = Boolean(process.env.OPENROUTER_API_KEY);

  if (!hasGemini && !hasGrok && !hasOpenrouter) {
    throw new Error("No AI provider API key configured. Set GEMINI_API_KEY, GROK_API_KEY or OPENROUTER_API_KEY.");
  }

  if (hasGemini) {
    console.log("[AI Config] GEMINI_API_KEY detected — attempting direct Gemini usage.");
  } else if (hasGrok) {
    console.log("[AI Config] GROK_API_KEY detected — will use Grok as fallback.");
  } else {
    console.log("[AI Config] OPENROUTER_API_KEY detected — using OpenRouter.");
  }
};

export default validateAiConfig;
