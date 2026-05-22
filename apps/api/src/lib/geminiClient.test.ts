import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { callModel } from "./geminiClient";

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.GROK_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
});

const SYSTEM = "You are a helpful assistant.";
const USER = "What went wrong?";

// Helper — returns a mock fetch that responds with Gemini-shaped JSON
const geminiMock = (text: string) =>
  vi.fn(async () => ({
    ok: true,
    json: async () => ({
      candidates: [{ content: { parts: [{ text }] }, finishReason: "STOP" }],
    }),
    text: async () => "",
  })) as any;

// Helper — returns a mock fetch that responds with OpenRouter-shaped JSON
const openRouterMock = (content: string) =>
  vi.fn(async () => ({
    ok: true,
    json: async () => ({
      choices: [{ message: { content } }],
    }),
    text: async () => "",
  })) as any;

describe("callModel — Gemini primary path", () => {
  it("calls Google Generative Language endpoint when GEMINI_API_KEY is set", async () => {
    process.env.GEMINI_API_KEY = "test-gemini-key";
    const fetchMock = geminiMock('{"type":"backend","reasoning":"r","cause":"c","fix":["f"],"severity":"high"}');
    global.fetch = fetchMock;

    const result = await callModel(SYSTEM, USER);

    expect(result.provider).toBe("gemini");
    expect(result.usedKey).toBe("GEMINI_API_KEY");
    expect(result.content).toContain("backend");

    const calledUrl = (fetchMock.mock.calls[0] as any)[0] as string;
    expect(calledUrl).toContain("generativelanguage.googleapis.com");
    expect(calledUrl).toContain("generateContent");
    expect(calledUrl).toContain("test-gemini-key");
  });

  it("sends system_instruction and contents fields (v1beta format)", async () => {
    process.env.GEMINI_API_KEY = "test-gemini-key";
    const fetchMock = geminiMock("{}");
    global.fetch = fetchMock;

    try { await callModel(SYSTEM, USER); } catch { /* parse may fail, that's fine */ }

    const opts = (fetchMock.mock.calls[0] as any)[1] as RequestInit;
    const sentBody = JSON.parse(opts.body as string);
    expect(sentBody).toHaveProperty("system_instruction");
    expect(sentBody).toHaveProperty("contents");
    expect(sentBody.contents[0].role).toBe("user");
  });
});

describe("callModel — OpenRouter fallback path", () => {
  it("calls OpenRouter when only GROK_API_KEY is set", async () => {
    process.env.GROK_API_KEY = "test-grok-key";
    const fetchMock = openRouterMock("hello");
    global.fetch = fetchMock;

    const result = await callModel(SYSTEM, USER);

    expect(result.provider).toBe("openrouter");
    expect(result.usedKey).toBe("GROK_API_KEY");

    const calledUrl = (fetchMock.mock.calls[0] as any)[0] as string;
    expect(calledUrl).toBe("https://openrouter.ai/api/v1/chat/completions");

    const opts = (fetchMock.mock.calls[0] as any)[1];
    expect(opts.headers.Authorization).toBe("Bearer test-grok-key");
  });

  it("calls OpenRouter when only OPENROUTER_API_KEY is set", async () => {
    process.env.OPENROUTER_API_KEY = "test-or-key";
    const fetchMock = openRouterMock("ok");
    global.fetch = fetchMock;

    const result = await callModel(SYSTEM, USER);

    expect(result.provider).toBe("openrouter");
    expect(result.usedKey).toBe("OPENROUTER_API_KEY");
  });
});

describe("callModel — error handling", () => {
  it("throws when no API key is configured", async () => {
    await expect(callModel(SYSTEM, USER)).rejects.toThrow();
  });
});
