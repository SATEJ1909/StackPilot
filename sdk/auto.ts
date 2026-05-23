/**
 * Side-effect-only entry point for zero-config init.
 *
 * Usage:
 *   import "stackpilot-sdk-satej/auto";
 *
 * The project key is read from (checked in order):
 *   1. window.__STACKPILOT_PROJECT_KEY__
 *   2. <meta name="stackpilot-key" content="...">
 *
 * If no key is found, initialization is silently skipped.
 */

import { init } from "./index.js";

declare global {
  interface Window {
    __STACKPILOT_PROJECT_KEY__?: string;
  }
}

const getKeyFromMeta = (): string | null => {
  if (typeof document === "undefined") {
    return null;
  }

  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="stackpilot-key"]',
  );

  return meta?.content?.trim() || null;
};

const resolve = (): string | null => {
  // 1. Global variable (set by framework plugins / inline scripts)
  if (
    typeof window !== "undefined" &&
    typeof window.__STACKPILOT_PROJECT_KEY__ === "string" &&
    window.__STACKPILOT_PROJECT_KEY__.trim()
  ) {
    return window.__STACKPILOT_PROJECT_KEY__.trim();
  }

  // 2. <meta name="stackpilot-key" content="...">
  return getKeyFromMeta();
};

const key = resolve();

if (key) {
  init(key);
}
