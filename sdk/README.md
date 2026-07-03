# StackPilot SDK

Browser **and** Node.js error logging SDK for StackPilot.

```txt
Package : stackpilot-sdk-satej
Version : 2.0.0
Default endpoint: https://stackpilot-oiys.onrender.com/api/v1/logs
```

---

## Install

```sh
npm install stackpilot-sdk-satej
# or
pnpm add stackpilot-sdk-satej
```

---

## Browser SDK

### Quick start (one line)

```ts
import { init } from "stackpilot-sdk-satej";

init("YOUR_PROJECT_KEY");
```

That's it. The SDK automatically:
- captures uncaught errors (`window.onerror`)
- captures unhandled promise rejections

### Script tag (zero JS, no bundler)

```html
<script
  src="https://unpkg.com/stackpilot-sdk-satej"
  data-project-key="YOUR_PROJECT_KEY"
></script>
```

Optional attributes: `data-endpoint`, `data-debug="true"`.

### Auto-init (meta tag)

```html
<!-- in your HTML <head> -->
<meta name="stackpilot-key" content="YOUR_PROJECT_KEY" />
```

```ts
import "stackpilot-sdk-satej/auto";
```

### Next.js

```env
# .env.local
NEXT_PUBLIC_STACKPILOT_PROJECT_KEY=your_project_key
```

```tsx
"use client";
import { useEffect } from "react";
import { init } from "stackpilot-sdk-satej";

export function StackPilotProvider() {
  useEffect(() => init(process.env.NEXT_PUBLIC_STACKPILOT_PROJECT_KEY!), []);
  return null;
}
```

Render `<StackPilotProvider />` once near your app root.

### Manual capture

```ts
import { capture } from "stackpilot-sdk-satej";

try {
  // ...
} catch (err) {
  capture(err);
}
```

### All options

| Option       | Type       | Default                              | Description                                  |
| ------------ | ---------- | ------------------------------------ | -------------------------------------------- |
| `projectKey` | `string`   | **required**                         | Project key from the StackPilot dashboard     |
| `endpoint`   | `string?`  | hosted StackPilot API                | Custom log ingest URL                         |
| `enabled`    | `boolean?` | `true`                               | Set `false` to disable without code removal   |
| `debug`      | `boolean?` | `false`                              | Print warnings in browser console             |
| `sampleRate` | `number?`  | `1`                                  | Fraction of errors to capture (0–1)           |

### Cleanup

```ts
const stop = init("YOUR_PROJECT_KEY");
// later:
stop(); // removes listeners, clears config
```

---

## Node.js Backend SDK

Requires **Node 18+** (uses native `fetch`). Zero runtime dependencies.

### Import path

```ts
import { init, captureError } from "stackpilot-sdk-satej/node";
```

### Quick start

```ts
import { init } from "stackpilot-sdk-satej/node";

// Call once at server startup.
const stop = init("YOUR_PROJECT_KEY");

// init() also registers:
//   process.on("uncaughtException", ...)
//   process.on("unhandledRejection", ...)
```

### Manual capture

```ts
import { captureError } from "stackpilot-sdk-satej/node";

app.get("/checkout", async (req, res) => {
  try {
    await processPayment();
  } catch (err) {
    captureError(err);   // non-blocking
    res.status(500).send("Payment failed");
  }
});
```

---

### Framework Middlewares

#### Express

```ts
import express from "express";
import { init, expressMiddleware } from "stackpilot-sdk-satej/node";

init("YOUR_PROJECT_KEY");

const app = express();
// ... your routes ...
app.use(expressMiddleware()); // must be last
```

#### Fastify

```ts
import Fastify from "fastify";
import { fastifyPlugin } from "stackpilot-sdk-satej/node";

const fastify = Fastify();
fastify.register(fastifyPlugin, { projectKey: "YOUR_PROJECT_KEY" });
```

#### Hapi

```ts
import Hapi from "@hapi/hapi";
import { hapiPlugin } from "stackpilot-sdk-satej/node";

const server = Hapi.server({ port: 3000 });
await server.register({
  plugin: hapiPlugin,
  options: { projectKey: "YOUR_PROJECT_KEY" },
});
```

#### Koa

```ts
import Koa from "koa";
import { init, koaMiddleware } from "stackpilot-sdk-satej/node";

init("YOUR_PROJECT_KEY");

const app = new Koa();
app.use(koaMiddleware()); // place near top of middleware stack
```

### All Node options

| Option        | Type       | Default                  | Description                                 |
| ------------- | ---------- | ------------------------ | ------------------------------------------- |
| `projectKey`  | `string`   | **required**             | Project key from the StackPilot dashboard    |
| `endpoint`    | `string?`  | hosted StackPilot API    | Custom log ingest URL                        |
| `enabled`     | `boolean?` | `true`                   | Set `false` to disable                       |
| `debug`       | `boolean?` | `false`                  | Print warnings to stderr                     |
| `environment` | `string?`  | `process.env.NODE_ENV`   | Environment label attached to every log      |

---

## Troubleshooting

- Confirm the project key exists in your StackPilot dashboard.
- Enable `debug: true` to see SDK warnings.
- For custom endpoints, make sure CORS allows your server's origin on POST `/api/v1/logs`.
- Node SDK requires Node 18+. Run `node --version` to verify.
