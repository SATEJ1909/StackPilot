import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

beforeEach(() => {
  vi.resetAllMocks();
});

afterEach(() => {
  delete process.env.GEMINI_API_KEY;
});

// Mock redis functions used by the service
vi.mock("../../lib/ioredis.js", () => {
  return {
    redisGet: vi.fn(async () => null),
    redisSetEx: vi.fn(async () => true),
  };
});

import { analyzeError } from "./ai.service";

// Mock global fetch to simulate OpenRouter-style response
const makeFetchMock = (payload: any) => {
  return vi.fn(async (url: string, opts: any) => {
    return {
      ok: true,
      json: async () => ({ choices: [{ message: { content: JSON.stringify(payload) } }] }),
    } as any;
  });
};

describe("analyzeError integration", () => {
  it("returns parsed analysis when callModel returns valid JSON", async () => {
    process.env.GEMINI_API_KEY = "test-gemini";

    // Replace global.fetch used by geminiClient and fallback path
    // @ts-ignore
    global.fetch = makeFetchMock({
      type: "backend",
      reasoning: "Stack overflow in handler",
      cause: "Null pointer in processRequest",
      fix: ["Check for null before use"],
      severity: "high",
    });

    const result = await analyzeError({ message: "Test error", stack: "stacktrace", route: "/test" });

    expect(result).toBeTruthy();
    expect(result?.type).toBe("backend");
    expect(result?.severity).toBe("high");
    expect(Array.isArray(result?.fix)).toBe(true);
  });
});
