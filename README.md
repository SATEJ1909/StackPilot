# StackPilot

StackPilot is an AI-powered error monitoring dashboard with a browser SDK.

It lets you create projects, collect browser errors from client apps, group repeated failures, and generate AI-assisted analysis for cause, severity, and possible fixes.

## Live Services

```txt
API: https://stackpilot-oiys.onrender.com
Log endpoint: https://stackpilot-oiys.onrender.com/api/v1/logs
SDK package: stackpilot-sdk-satej
```

## Project Structure

```text
apps/
  web/        Next.js dashboard
  api/        Express API

packages/
  ui/         Shared React components
  eslint-config/
  typescript-config/

sdk/          Published browser logging SDK
```

## Stack

- Turborepo
- pnpm workspaces
- Next.js 16
- React 19
- Express 5
- MongoDB/Mongoose
- Redis/BullMQ
- Socket.IO
- TypeScript

## Use StackPilot In Your App

Install the SDK:

```sh
npm install stackpilot-sdk-satej
```

or:

```sh
pnpm add stackpilot-sdk-satej
```

Initialize it once in browser/client code:

```ts
import { initLogger } from "stackpilot-sdk-satej";

initLogger({
  projectKey: "YOUR_PROJECT_KEY",
  endpoint: "https://stackpilot-oiys.onrender.com/api/v1/logs",
});
```

Manual logging:

```ts
import { logError } from "stackpilot-sdk-satej";

try {
  // app code
} catch (error) {
  logError(error);
}
```

## Local Development

Requirements:

- Node.js `18+`
- pnpm `9+`
- MongoDB
- Redis
- GitHub OAuth app
 - GitHub OAuth app
 - Google Gemini API key (set `GEMINI_API_KEY`) — `OPENROUTER_API_KEY` is accepted as a fallback

Install dependencies:

```sh
pnpm install
```

Run the monorepo:

```sh
pnpm dev
```

Useful commands:

```sh
pnpm build
pnpm lint
pnpm check-types
pnpm --filter web dev
pnpm --filter api dev
pnpm --filter stackpilot-sdk-satej build
```

## Environment

Frontend:

```env
NEXT_PUBLIC_API_URL=https://stackpilot-oiys.onrender.com
NEXT_PUBLIC_SOCKET_URL=https://stackpilot-oiys.onrender.com
```

API:

```env
MONGO_URI=...
JWT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GEMINI_API_KEY=... # Google key for Gemini
OPENROUTER_API_KEY=... # optional fallback
REDIS_URL=...
FRONTEND_URL=https://your-frontend-domain.com
CORS_ORIGIN=https://your-frontend-domain.com
```

Use comma-separated values for multiple frontend origins, or `CORS_ORIGIN=*` if SDK log ingestion must accept browser requests from customer apps.

See [setup.readme.md](./setup.readme.md) for the full setup and troubleshooting guide.
