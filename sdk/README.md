# StackPilot SDK

Browser error logging SDK for StackPilot.

```txt
Package: stackpilot-sdk-satej
Default endpoint: https://stackpilot-oiys.onrender.com/api/v1/logs
```

## Install

```sh
npm install stackpilot-sdk-satej
```

```sh
pnpm add stackpilot-sdk-satej
```

## Setup

Initialize the SDK once in browser/client code.

```ts
import { initLogger } from "stackpilot-sdk-satej";

initLogger({
  projectKey: "YOUR_PROJECT_KEY",
  endpoint: "https://stackpilot-oiys.onrender.com/api/v1/logs",
});
```

The SDK automatically captures:

- uncaught browser errors from `window.onerror`
- unhandled promise rejections

## Manual Logging

```ts
import { captureError, logError } from "stackpilot-sdk-satej";

try {
  // app code
} catch (error) {
  logError(error);
}

captureError(new Error("Checkout failed"));
```

## Next.js Setup

Add environment variables:

```env
NEXT_PUBLIC_STACKPILOT_PROJECT_KEY=your_project_key
NEXT_PUBLIC_STACKPILOT_ENDPOINT=https://stackpilot-oiys.onrender.com/api/v1/logs
```

Create a small client component:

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

Render `<StackPilotProvider />` once near your app root.

## Options

```ts
type LoggerConfig = {
  projectKey: string;
  endpoint: string;
  enabled?: boolean;
  debug?: boolean;
};
```

- `projectKey`: project key from the StackPilot dashboard.
- `endpoint`: full log ingestion endpoint, ending in `/api/v1/logs`.
- `enabled`: set to `false` to disable capture without removing setup code.
- `debug`: set to `true` to print SDK warnings in the browser console.

## Cleanup

`initLogger` returns a cleanup function.

```ts
const cleanup = initLogger({
  projectKey: "YOUR_PROJECT_KEY",
  endpoint: "https://stackpilot-oiys.onrender.com/api/v1/logs",
});

cleanup();
```

You can also call:

```ts
import { resetLogger } from "stackpilot-sdk-satej";

resetLogger();
```

## Test It

After setup, trigger a test error in the browser:

```ts
throw new Error("StackPilot test error");
```

Then open your StackPilot dashboard and check the selected project.

## Troubleshooting

If logs do not appear:

- confirm the endpoint is `https://stackpilot-oiys.onrender.com/api/v1/logs`
- confirm the project key exists in your StackPilot dashboard
- confirm your app runs the SDK in browser/client code
- confirm the backend CORS config allows your frontend origin
- enable `debug: true` and check the browser console
