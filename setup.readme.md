# StackPilot Setup Guide

This guide explains how to use the deployed StackPilot project and how to run it locally.

## Deployed Project

```txt
API base URL: https://stackpilot-oiys.onrender.com
REST API URL: https://stackpilot-oiys.onrender.com/api/v1
Log ingestion endpoint: https://stackpilot-oiys.onrender.com/api/v1/logs
Published SDK package: stackpilot-sdk-satej
```

## Quick Start For SDK Users

1. Create a project in the StackPilot dashboard.
2. Copy the generated project key.
3. Install the SDK:

```sh
npm install stackpilot-sdk-satej
```

or:

```sh
pnpm add stackpilot-sdk-satej
```

4. Initialize the SDK once in browser/client code:

```ts
import { initLogger } from "stackpilot-sdk-satej";

initLogger({
  projectKey: "YOUR_PROJECT_KEY",
  endpoint: "https://stackpilot-oiys.onrender.com/api/v1/logs",
});
```

5. Trigger a test error and confirm it appears in the dashboard.

```ts
throw new Error("StackPilot test error");
```

Manual logging is also supported:

```ts
import { captureError, logError } from "stackpilot-sdk-satej";

logError(new Error("Checkout failed"));
captureError(new Error("Payment retry failed"));
```

## Next.js Example

Add these environment variables to your app:

```env
NEXT_PUBLIC_STACKPILOT_PROJECT_KEY=your_project_key
NEXT_PUBLIC_STACKPILOT_ENDPOINT=https://stackpilot-oiys.onrender.com/api/v1/logs
```

Initialize in a client component or browser-only entry file:

```tsx
"use client";

import { useEffect } from "react";
import { initLogger } from "stackpilot-sdk-satej";

export function StackPilotProvider() {
  useEffect(() => {
    return initLogger({
      projectKey: process.env.NEXT_PUBLIC_STACKPILOT_PROJECT_KEY!,
      endpoint: process.env.NEXT_PUBLIC_STACKPILOT_ENDPOINT!,
    });
  }, []);

  return null;
}
```

Render `<StackPilotProvider />` once near the root of your app.

## What The SDK Captures

- uncaught browser errors from `window.onerror`
- unhandled promise rejections
- manual errors sent through `logError` or `captureError`

The SDK sends:

```json
{
  "projectKey": "your_project_key",
  "message": "Error message",
  "stack": "Stack trace",
  "route": "Current browser URL",
  "timestamp": "ISO timestamp"
}
```

## Local Development

Requirements:

- Node.js `18+`
- pnpm `9+`
- MongoDB database
- Redis instance
- GitHub OAuth app
- Google Gemini API key (set `GEMINI_API_KEY`), `OPENROUTER_API_KEY` can be used as a fallback

Install dependencies:

```sh
pnpm install
```

Create `apps/api/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://USER:PASSWORD@HOST/DATABASE
JWT_SECRET=replace_with_a_strong_secret
GITHUB_CLIENT_ID=replace_with_github_oauth_client_id
GITHUB_CLIENT_SECRET=replace_with_github_oauth_client_secret
GEMINI_API_KEY=replace_with_google_gemini_api_key
# Optional fallback: OPENROUTER_API_KEY=replace_with_openrouter_api_key
REDIS_URL=redis://localhost:6379
FRONTEND_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3000
```

Create `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

Run everything:

```sh
pnpm dev
```

Or run apps separately:

```sh
pnpm --filter api dev
pnpm --filter web dev
```

## Production Environment

Frontend:

```env
NEXT_PUBLIC_API_URL=https://stackpilot-oiys.onrender.com
NEXT_PUBLIC_SOCKET_URL=https://stackpilot-oiys.onrender.com
```

`NEXT_PUBLIC_API_URL` can be either the API host or the full `/api/v1` URL. The web app normalizes both forms.

API:

```env
MONGO_URI=...
JWT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
OPENROUTER_API_KEY=...
REDIS_URL=...
FRONTEND_URL=https://your-frontend-domain.com
CORS_ORIGIN=https://your-frontend-domain.com
```

If you need to allow multiple deployed web origins, separate them with commas:

```env
CORS_ORIGIN=https://your-production-web.com,https://your-preview-web.vercel.app
```

> **Note:** The `/api/v1/logs` SDK ingest endpoint automatically accepts requests from **any origin** regardless of `CORS_ORIGIN`. You do not need to set `CORS_ORIGIN=*`. The `CORS_ORIGIN`/`FRONTEND_URL` values only restrict access to authenticated dashboard routes (auth, projects, errors).

GitHub OAuth callback:

```txt
https://stackpilot-oiys.onrender.com/api/v1/auth/github/callback
```

## Build And Publish SDK

The SDK is published as:

```txt
stackpilot-sdk-satej
```

Build locally:

```sh
pnpm --filter stackpilot-sdk-satej build
```

Publish a new version:

```sh
cd sdk
npm version patch
npm publish --access public
```

## Verification Checklist

- Dashboard can sign in with GitHub.
- User can create a project.
- Project page shows a project key.
- SDK snippet uses `https://stackpilot-oiys.onrender.com/api/v1/logs`.
- Customer app sends a `POST` request to `/api/v1/logs`.
- Dashboard shows grouped errors.
- AI analysis completes and updates the dashboard.

## Troubleshooting

If logs do not appear:

1. Confirm the SDK is initialized in browser code, not server-only code.
2. Confirm the project key exists in StackPilot.
3. Confirm the endpoint is exactly `https://stackpilot-oiys.onrender.com/api/v1/logs`.
4. Check the browser Network tab for CORS errors. The `/api/v1/logs` endpoint accepts any origin — CORS errors on this route indicate a network or URL misconfiguration, not an origin restriction.
5. Set `debug: true` in `initLogger`.
6. Check API logs for queue, MongoDB, or validation errors.

If GitHub login fails:

1. Confirm `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`.
2. Confirm the OAuth callback URL is `https://stackpilot-oiys.onrender.com/api/v1/auth/github/callback`.
3. Confirm `FRONTEND_URL` points to the deployed dashboard.
4. Confirm the GitHub account has a verified email.
