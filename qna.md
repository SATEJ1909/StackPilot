# StackPilot — 60 Questions & Answers

A comprehensive Q&A covering every layer of the StackPilot system, from basic concepts to advanced internals.

---

## Table of Contents

| # | Category | Question |
|---|----------|----------|
| 1 | Overview | What is StackPilot? |
| 2 | Overview | What real-world problem does StackPilot solve? |
| 3 | Overview | Who is the target user? |
| 4 | Architecture | What is the high-level architecture? |
| 5 | Architecture | What is the project structure inside the monorepo? |
| 6 | Architecture | How does the data flow from a user's browser to the dashboard? |
| 7 | Tech Stack | What is the full tech stack? |
| 8 | Tech Stack | Why was Turborepo chosen as the monorepo tool? |
| 9 | Tech Stack | Why pnpm over npm or yarn? |
| 10 | Tech Stack | What role does Redis play in the system? |
| 11 | Frontend | What framework powers the dashboard? |
| 12 | Frontend | How is client-side authentication managed? |
| 13 | Frontend | How does the frontend communicate with the API? |
| 14 | Frontend | What charting / visualization libraries are used? |
| 15 | Frontend | How are real-time updates pushed to the dashboard? |
| 16 | Backend | What framework and version is the API built on? |
| 17 | Backend | How are the API routes organized? |
| 18 | Backend | What does the server entry point (`index.ts`) do on startup? |
| 19 | Backend | How is CORS configured and why is it split? |
| 20 | Database | What database is used and how are models defined? |
| 21 | Database | What are the core Mongoose schemas? |
| 22 | Database | How are database indexes used for performance? |
| 23 | Auth | How does GitHub OAuth authentication work? |
| 24 | Auth | How is the JWT token lifecycle managed? |
| 25 | Auth | How are GitHub access tokens stored securely? |
| 26 | Auth | How does the `isAuthenticated` middleware work? |
| 27 | SDK | What is the StackPilot SDK? |
| 28 | SDK | What are all the ways to install and initialize the SDK? |
| 29 | SDK | What data does the SDK capture and send? |
| 30 | SDK | How does the SDK auto-init work from a `<script>` tag? |
| 31 | SDK | What is the `auto` entry point? |
| 32 | Log Ingestion | How does a log go from SDK to database? |
| 33 | Log Ingestion | What is the BullMQ queue and how does it work? |
| 34 | Log Ingestion | What happens if Redis / BullMQ is unavailable? |
| 35 | Error Grouping | How are incoming errors grouped together? |
| 36 | Error Grouping | What is the ErrorGroup schema and what does each field mean? |
| 37 | AI Analysis | How does AI-powered root-cause analysis work? |
| 38 | AI Analysis | What AI providers and models are supported? |
| 39 | AI Analysis | How does the multi-model fallback chain work? |
| 40 | AI Analysis | How is the AI response parsed and validated? |
| 41 | AI Analysis | How is AI analysis cached? |
| 42 | Real-Time | How does Socket.IO power real-time updates? |
| 43 | Security | What rate limiting strategies are in place? |
| 44 | Security | How is input validated on the log ingestion endpoint? |
| 45 | Deployment | How is the system deployed in production? |
| 46 | Deployment | What environment variables are required? |
| 47 | Deployment | How does graceful shutdown work? |
| 48 | Advanced | How does the ownership model prevent cross-user data access? |
| 49 | Advanced | What is the `aiAnalyzed` state machine and why does it exist? |
| 50 | Advanced | What are the system's current limitations and potential improvements? |
| | | |
| | **Deep Dive: Component Explanations** | |
| 51 | Deep Dive | The Browser SDK — How does it actually capture and ship errors? |
| 52 | Deep Dive | The Express API — How does the backend process everything? |
| 53 | Deep Dive | The Next.js Web Dashboard — How does the frontend work? |
| 54 | Deep Dive | The AI Service — How does the AI analysis pipeline actually work end-to-end? |
| 55 | Deep Dive | MongoDB & Mongoose — How does the data layer work? |
| 56 | Deep Dive | Redis & ioredis — How does the caching and pub-sub layer work? |
| 57 | Deep Dive | BullMQ — How does the background job system work? |
| 58 | Deep Dive | Socket.IO — How does real-time communication work? |
| 59 | Deep Dive | GitHub OAuth — How does the entire authentication system work? |
| 60 | Deep Dive | Turborepo + pnpm Monorepo — How does the build system tie everything together? |

---

## 1. What is StackPilot?

**StackPilot** is an AI-powered error monitoring dashboard with a companion browser SDK. It allows developers to create projects, collect browser errors from client applications, automatically group repeated failures, and generate AI-assisted root-cause analysis including cause, severity, and suggested fixes.

**Key components:**
- **Browser SDK** (`stackpilot-sdk-satej`) — a lightweight JavaScript library installed in client apps that captures errors and sends them to StackPilot.
- **Express API** (`apps/api`) — a REST + WebSocket backend that ingests logs, manages projects/users, and orchestrates AI analysis.
- **Next.js Dashboard** (`apps/web`) — a React-based web UI where developers monitor errors, view AI analysis, and manage projects.

---

## 2. What real-world problem does StackPilot solve?

When you deploy a web application, errors happen in your users' browsers — and you rarely see them. Developers typically rely on `console.log` or hope users report bugs. StackPilot solves this by:

1. **Automatic capture** — the SDK hooks into `window.onerror` and `unhandledrejection`, so every uncaught error is captured without manual instrumentation.
2. **Intelligent grouping** — instead of showing thousands of individual error instances, StackPilot deduplicates them into error groups via a stable hash.
3. **AI-powered diagnosis** — each unique error group is automatically analyzed by AI (Google Gemini or OpenRouter fallback) to identify the root cause, severity, and actionable fix steps.
4. **Real-time visibility** — the dashboard updates in real-time via Socket.IO, so developers see new errors and completed analyses instantly.

Think of it as a lightweight, self-hostable alternative to Sentry or Datadog with built-in AI analysis.

---

## 3. Who is the target user?

StackPilot is designed for:
- **Frontend and full-stack developers** who want visibility into browser errors across their deployed applications.
- **Small teams and solo developers** who need error monitoring without enterprise pricing.
- **Developers evaluating AI-assisted debugging** who want to see how LLMs can analyze and triage errors automatically.

---

## 4. What is the high-level architecture?

```
┌─────────────┐     POST /api/v1/logs     ┌──────────────────┐
│  Client App  │ ───────────────────────▶ │   Express API     │
│  (with SDK)  │                          │   (apps/api)      │
└─────────────┘                          │                    │
                                          │  ┌──────────────┐ │
                                          │  │  BullMQ Queue │ │     ┌───────────────┐
                                          │  └──────┬───────┘ │     │   MongoDB      │
                                          │         │         │ ──▶ │   (Mongoose)   │
                                          │  ┌──────▼───────┐ │     └───────────────┘
                                          │  │  Log Worker   │ │
                                          │  └──────┬───────┘ │     ┌───────────────┐
                                          │         │         │ ──▶ │   Redis        │
                                          │  ┌──────▼───────┐ │     │   (Cache/Queue)│
                                          │  │  AI Service   │ │     └───────────────┘
                                          │  └──────┬───────┘ │
                                          │         │         │     ┌───────────────┐
                                          │  ┌──────▼───────┐ │ ──▶ │ Gemini / OR   │
                                          │  │  Socket.IO   │ │     │ (AI Providers)│
                                          │  └──────┬───────┘ │     └───────────────┘
                                          └─────────┼─────────┘
                                                    │
                                          ┌─────────▼─────────┐
                                          │  Next.js Dashboard │
                                          │  (apps/web)        │
                                          └────────────────────┘
```

The system follows a **producer-consumer architecture**:
1. Client apps send errors to the API via the SDK.
2. The API queues log jobs through BullMQ (backed by Redis).
3. A background worker processes each log: validates, groups, persists, and triggers AI analysis.
4. AI results are cached in Redis and pushed to the dashboard via Socket.IO.

---

## 5. What is the project structure inside the monorepo?

```
StackPilot/
├── apps/
│   ├── api/                    # Express 5 REST API + WebSocket server
│   │   └── src/
│   │       ├── features/       # Feature-based modules
│   │       │   ├── auth/       # GitHub OAuth (controller, service, model, routes)
│   │       │   ├── error-group/# Error grouping + AI analysis
│   │       │   ├── logs/       # Log ingestion + processing
│   │       │   └── project/    # Project CRUD
│   │       ├── lib/            # Shared utilities (Redis, queue, Gemini client, CORS, Socket.IO)
│   │       ├── middleware/     # Auth guard, rate limiters
│   │       ├── workers/        # BullMQ log worker
│   │       └── index.ts        # Server entry point
│   │
│   └── web/                    # Next.js 16 dashboard
│       ├── app/                # App Router pages (dashboard, auth, components)
│       └── lib/                # API client, auth utilities, config
│
├── packages/
│   ├── ui/                     # Shared React component library
│   ├── eslint-config/          # Shared ESLint configuration
│   └── typescript-config/      # Shared TypeScript configuration
│
├── sdk/                        # Published browser SDK (stackpilot-sdk-satej)
│   ├── index.ts                # Main SDK entry point
│   └── auto.ts                 # Zero-config auto-init module
│
├── turbo.json                  # Turborepo task pipeline configuration
├── pnpm-workspace.yaml         # pnpm workspace definition
└── package.json                # Root package with monorepo scripts
```

Each API feature follows a consistent **4-file pattern**: `*.model.ts`, `*.service.ts`, `*.controller.ts`, `*.routes.ts` — separating data shape, business logic, HTTP handling, and route registration.

---

## 6. How does the data flow from a user's browser to the dashboard?

**Step-by-step flow:**

1. **SDK captures error** — `window.onerror` or `unhandledrejection` fires in the client app. The SDK calls `logError()`.
2. **SDK sends HTTP POST** — a `fetch()` request is sent to `POST /api/v1/logs` with `{ projectKey, message, stack, route, timestamp }`. The `keepalive: true` flag ensures the request survives page unloads.
3. **API receives the log** — the `processLogHandler` controller validates the `projectKey` field.
4. **BullMQ queues the job** — if Redis is available, the log is added to the `log-ingestion` queue via `addLogJob()`. If queueing fails, the log is processed synchronously as a fallback.
5. **Worker processes the log** — the `logWorker` picks up the job, calls `processLog()`:
   - Validates all fields (message, stack, route lengths).
   - Looks up the project by `projectKey`.
   - Generates a stable hash from `(normalizedMessage + route + firstStackLine)`.
   - Upserts an `ErrorGroup` document (atomic `findOneAndUpdate` with `$inc count`).
   - Creates an individual `Log` document linked to the error group.
6. **AI analysis is triggered** — if this is a new error group (`aiAnalyzed === "pending"`), the service acquires a lock by atomically setting `aiAnalyzed` to `"processing"`, then runs `analyzeError()` in the background.
7. **AI response is stored** — the analysis result (type, cause, fix, severity, reasoning) is saved to the `ErrorGroup` document.
8. **Socket.IO emits update** — `emitAnalysisUpdate()` pushes the result to all dashboard clients watching that project room.
9. **Dashboard re-renders** — the Next.js frontend receives the `analysis_updated` event and updates the error group in real-time.

---

## 7. What is the full tech stack?

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Monorepo** | Turborepo | ^2.8 | Task orchestration, caching, parallel builds |
| **Package Manager** | pnpm | 9.0 | Fast, disk-efficient dependency management |
| **Language** | TypeScript | 5.9 / 6.0 | Type safety across all packages |
| **Frontend** | Next.js | 16.2 | React framework with App Router |
| **UI Library** | React | 19.2 | Component-based UI |
| **Styling** | Tailwind CSS | v4 | Utility-first CSS framework |
| **Charts** | Recharts | ^3.8 | Data visualization (error trends, analytics) |
| **Animations** | Framer Motion | ^12.38 | Page transitions, micro-animations |
| **Icons** | Lucide React | ^1.16 | SVG icon library |
| **Data Fetching** | SWR | ^2.4 | Stale-while-revalidate caching for API calls |
| **Real-Time (Client)** | socket.io-client | ^4.8 | WebSocket connection to API |
| **Backend** | Express | 5.2 | HTTP server framework |
| **Database** | MongoDB + Mongoose | ^9.3 | Document database with ODM |
| **Cache / Pub-Sub** | Redis (ioredis) | ^5.10 | Caching AI results, rate limiting, BullMQ |
| **Job Queue** | BullMQ | ^5.76 | Background log processing |
| **Real-Time (Server)** | Socket.IO | ^4.8 | WebSocket server for live updates |
| **Auth** | JWT (jsonwebtoken) | ^9.0 | Stateless token authentication |
| **Auth Provider** | GitHub OAuth | — | Social login |
| **AI (Primary)** | Google Gemini REST API | v1beta | Error analysis (gemini-2.0-flash, 1.5-flash, 1.5-pro) |
| **AI (Fallback)** | OpenRouter | — | Fallback via DeepSeek, Qwen, auto-routing |
| **HTTP Client** | Axios | ^1.13 | GitHub OAuth token exchange |
| **Rate Limiting** | express-rate-limit + Redis Store | — | API abuse prevention |
| **SDK** | Vanilla TypeScript | — | Zero-dependency browser error capture |

---

## 8. Why was Turborepo chosen as the monorepo tool?

Turborepo is ideal for StackPilot because:

1. **Task dependency graph** — `turbo.json` defines that `build` tasks depend on their package's upstream `^build` dependencies. This means the SDK and shared packages build before the apps that consume them.
2. **Parallel execution** — the `dev` task runs `apps/web` and `apps/api` concurrently with a single `pnpm dev` command.
3. **Caching** — build outputs (`.next/**`, `dist/**`) are cached, so unchanged packages aren't rebuilt.
4. **Persistent tasks** — the `dev` task is configured with `"cache": false, "persistent": true`, meaning dev servers stay running and aren't cached.

The configuration in `turbo.json` is minimal:
```json
{
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": [".next/**", "dist/**"] },
    "dev":   { "cache": false, "persistent": true }
  }
}
```

---

## 9. Why pnpm over npm or yarn?

pnpm was chosen for several reasons:

1. **Disk efficiency** — pnpm uses a content-addressable store and hard links, so duplicate dependencies across `apps/api`, `apps/web`, and `sdk` don't consume extra disk space.
2. **Strict dependency resolution** — unlike npm's flat `node_modules`, pnpm creates a strict symlink structure that prevents "phantom dependency" bugs where code accidentally imports packages it doesn't declare.
3. **Native workspace support** — `pnpm-workspace.yaml` defines the monorepo boundaries:
   ```yaml
   packages:
     - "apps/*"
     - "packages/*"
     - "sdk"
   ```
4. **Speed** — pnpm is consistently faster than npm for installs, especially in CI environments.
5. **Turborepo integration** — Turborepo has first-class support for pnpm workspaces.

---

## 10. What role does Redis play in the system?

Redis serves **four distinct purposes** in StackPilot, each with its own connection instance:

| Connection | Purpose | Config |
|-----------|---------|--------|
| `redisConnection` ("app") | **AI analysis caching** — stores analysis results for 7 days keyed by a SHA-256 hash of (route + message + stack). This avoids redundant AI calls for identical errors. | `commandTimeout: 10s`, `maxRetries: 2` |
| `rateLimitRedisConnection` ("rate-limit") | **Distributed rate limiting** — powers `express-rate-limit` with a Redis store so rate limits work across multiple API instances. | `commandTimeout: 30s`, `offlineQueue: true` |
| `bullQueueRedisConnection` ("bullmq-queue") | **BullMQ producer** — the `logQueue` uses this connection to add jobs. | `maxRetries: null` (BullMQ requirement) |
| `bullWorkerRedisConnection` ("bullmq-worker") | **BullMQ consumer** — the `logWorker` uses a separate connection to process jobs. | `maxRetries: null`, `keepAlive: 30s` |

**Graceful degradation**: all Redis features are optional. If `REDIS_URL` is not set or Redis is unreachable, the system falls back to in-memory rate limiting and synchronous log processing. AI caching is simply skipped.

---

## 11. What framework powers the dashboard?

The dashboard uses **Next.js 16** with the **App Router** architecture and **React 19**. Key details:

- **Routing** — file-system based routing under `apps/web/app/` with directories for `dashboard/`, `auth/callback/`, and root pages.
- **Styling** — Tailwind CSS v4 with PostCSS integration.
- **Data fetching** — SWR (stale-while-revalidate) for API calls, providing automatic revalidation, caching, and error handling.
- **Animations** — Framer Motion for page transitions and micro-interactions.
- **Charts** — Recharts for error trend visualization and analytics panels.
- **Icons** — Lucide React for a consistent icon system.
- **Real-time** — Socket.IO client for live error and analysis updates.

All pages use the `"use client"` directive where browser APIs are needed (auth, Socket.IO, localStorage).

---

## 12. How is client-side authentication managed?

Authentication state is managed using **localStorage + a custom event system** in [`apps/web/lib/auth.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/web/lib/auth.ts):

```ts
const TOKEN_KEY = "stackpilot_token";
const TOKEN_EVENT = "stackpilot_token_change";
```

- **`setToken(token)`** — stores the JWT in `localStorage` and dispatches a custom `stackpilot_token_change` event.
- **`clearToken()`** — removes the token and dispatches the same event.
- **`getToken()`** — reads the token from `localStorage`, returning `null` on the server.
- **`useAuthToken()`** — a React hook built on `useSyncExternalStore` that subscribes to both `storage` events (cross-tab sync) and the custom `TOKEN_EVENT`. This ensures the UI re-renders instantly when authentication state changes, even across browser tabs.

The hook returns `null` during SSR (server snapshot), preventing hydration mismatches.

---

## 13. How does the frontend communicate with the API?

The frontend uses a typed API client in [`apps/web/lib/api.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/web/lib/api.ts):

1. **Base URL normalization** — `config.ts` normalizes `NEXT_PUBLIC_API_URL` to always end with `/api/v1`, whether the user provides just the host or the full path.
2. **Authenticated `request()` function** — every API call goes through a central `request<T>()` function that:
   - Reads the JWT from localStorage via `getToken()`.
   - Attaches it as a `Bearer` token in the `Authorization` header.
   - Parses the response as an `ApiEnvelope<T>` discriminated union (`{ success: true, data: T }` or `{ success: false, message }`).
   - Auto-clears the token on `401 Unauthorized` responses.
3. **Typed API functions** — `fetchProjects()`, `fetchErrorGroups()`, `analyzeError()`, `createProject()`, `deleteProject()`, `fetchLogs()`, etc.
4. **SWR integration** — these functions are typically used with SWR for automatic caching, revalidation, and error retry.

---

## 14. What charting / visualization libraries are used?

The dashboard uses:

- **Recharts v3.8** — a composable charting library built on D3 and React. Used for:
  - `ErrorTrendChart` — time-series visualization of error occurrences.
  - `AiStatusChart` — breakdown of AI analysis status (pending / processing / done).
  - Custom tooltips with styled components (`CustomTooltipProps`).
- **Status configuration** — charts use a `STATUS_CONFIG` object mapping AI analysis states to colors and labels.
- **Analytics Panel** — a `MetricCard` component for displaying aggregate statistics (total errors, severity breakdown, etc.).

---

## 15. How are real-time updates pushed to the dashboard?

Real-time updates use **Socket.IO** with a room-based architecture:

**Server side** ([`apps/api/src/lib/socket.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/lib/socket.ts)):
- Socket.IO is initialized with the HTTP server and configured with the same CORS settings as the API.
- Clients can join a room by emitting `join_project` with a `projectId`. This is how the dashboard subscribes to updates for a specific project.
- `emitAnalysisUpdate(projectId, data)` broadcasts an `analysis_updated` event to all clients in that project's room.

**Client side**:
- The dashboard connects to `SOCKET_BASE_URL` using `socket.io-client`.
- When viewing a project, the client emits `join_project` to subscribe.
- On receiving `analysis_updated`, the UI updates the error group's AI analysis data without requiring a page refresh or manual polling.

---

## 16. What framework and version is the API built on?

The API is built on **Express 5.2** — a notable upgrade from Express 4. Express 5 provides:

- **Native async/await support** in route handlers (no need for `express-async-errors`).
- **Improved routing** with better path matching.
- **TypeScript-first** development with `@types/express` v5.

The server is created using the standard Node.js `http.createServer(app)` pattern (rather than `app.listen()`) to allow Socket.IO to share the same HTTP server.

---

## 17. How are the API routes organized?

Routes follow a **feature-based modular pattern** with four routers mounted under `/api/v1`:

| Router | Mount Path | Endpoints | Auth Required |
|--------|-----------|-----------|---------------|
| `AuthRouter` | `/api/v1/auth` | `GET /github`, `GET /github/callback` | No (public OAuth flow) |
| `ProjectRouter` | `/api/v1/project` | `POST /`, `GET /`, `GET /:id`, `DELETE /:id` | Yes (all routes) |
| `LogsRouter` | `/api/v1/logs` | `POST /` (SDK ingest), `GET /:errorGroupId` | No for POST (SDK), Yes for GET |
| `ErrorRouter` | `/api/v1/error` | `GET /`, `GET /:errorId`, `POST /analyze` | Yes (all routes) |

Additionally, there is a health check at `GET /health` (no auth, no versioned prefix).

**Key design decision**: the `POST /api/v1/logs` endpoint is intentionally unauthenticated — it's called by the SDK from third-party customer apps, so it uses `projectKey` validation + rate limiting instead of JWT auth.

---

## 18. What does the server entry point (`index.ts`) do on startup?

The [`apps/api/src/index.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/index.ts) `main()` function performs a careful startup sequence:

1. **Load environment** — imports `./env.js` (dotenv) at the very top.
2. **Create Express app** — initializes Express with `express.json()` middleware.
3. **Initialize Socket.IO** — attaches Socket.IO to the HTTP server.
4. **Configure security** — sets `trust proxy: 1` (for Render's reverse proxy), disables `x-powered-by` header.
5. **Set up CORS** — creates two CORS policies (open for SDK ingest, restricted for dashboard).
6. **Mount routes** — registers all four feature routers.
7. **Validate environment** — checks that all required env vars are present (MONGO_URI, JWT_SECRET, GITHUB_CLIENT_ID/SECRET, at least one AI key).
8. **Connect to MongoDB** — `mongoose.connect(mongoUri)`.
9. **Validate AI config** — logs which AI provider (Gemini, Grok, or OpenRouter) is active.
10. **Initialize rate limiters** — creates Redis-backed (or in-memory fallback) rate limiters.
11. **Start listening** — `server.listen(PORT)`.
12. **Register shutdown handler** — listens for `SIGTERM` to gracefully close the HTTP server.

---

## 19. How is CORS configured and why is it split?

CORS is split into **two policies** because the API serves two fundamentally different types of clients:

### 1. Open CORS — SDK Log Ingest (`POST /api/v1/logs`)
```ts
createOpenCorsOptions() → {
  origin: "*",
  credentials: false,
  methods: ["POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
}
```
This is wide open because the SDK is installed in third-party customer apps running on arbitrary domains — just like Sentry or Datadog. Security is enforced through `projectKey` validation and rate limiting, not origin restrictions.

### 2. Restricted CORS — Dashboard API (everything else)
```ts
createCorsOptions() → {
  origin: configured allowlist from CORS_ORIGIN / FRONTEND_URL,
  credentials: true,
  methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}
```
Dashboard endpoints are restricted to the configured frontend origins. Multiple origins are supported via comma-separated values in `CORS_ORIGIN`.

The **routing decision** is made by middleware that checks `req.path === "/api/v1/logs" && method ∈ {POST, OPTIONS}`:
```ts
app.use((req, res, next) => {
  const isLogIngest = req.path === "/api/v1/logs" && (req.method === "POST" || req.method === "OPTIONS");
  isLogIngest ? openCors(req, res, next) : restrictedCors(req, res, next);
});
```

---

## 20. What database is used and how are models defined?

StackPilot uses **MongoDB** as its primary database, accessed through **Mongoose 9.3** ODM. 

MongoDB was chosen because:
- **Schema flexibility** — error data varies widely (different stack formats, optional fields), and a document model handles this naturally.
- **Atomic upserts** — `findOneAndUpdate` with `$inc` and `$setOnInsert` allows atomic error group creation and counting in a single operation.
- **Fast writes** — log ingestion needs high write throughput; MongoDB excels at this.

All models are defined using Mongoose schemas in their respective feature modules, with `{ timestamps: true }` for automatic `createdAt` / `updatedAt` fields.

---

## 21. What are the core Mongoose schemas?

### User Schema (`auth.model.ts`)
```ts
{ email: String (unique, sparse), name: String, avatar: String }
```

### AuthProvider Schema (`auth.model.ts`)
```ts
{ userId: ObjectId → User, provider: "github", providerId: String, accessToken: String (encrypted) }
```
Indexed: `(provider, providerId)` unique, `userId` secondary.

### Project Schema (`project.model.ts`)
```ts
{ name: String, userId: ObjectId → User (indexed), repoUrl: String (unique), projectKey: String (unique) }
```

### ErrorGroup Schema (`error.model.ts`)
```ts
{
  projectId: ObjectId → Project (indexed),
  hash: String,
  message: String,
  route: String,
  affectedRoutes: [String],
  count: Number (default 1),
  lastSeenAt: Date,
  cause: String,             // AI-generated
  fix: [String],             // AI-generated
  type: "frontend" | "backend" | "fullstack",  // AI-generated
  reasoning: String,         // AI-generated
  severity: "low" | "medium" | "high",         // AI-generated
  aiAnalyzed: "pending" | "processing" | "done"
}
```
Indexed: `(projectId, hash)` unique compound index.

### Log Schema (`logs.model.ts`)
```ts
{ projectId: ObjectId → Project, errorGroupId: ObjectId → Error, message: String, stack: String, route: String, timestamp: Date }
```

---

## 22. How are database indexes used for performance?

StackPilot uses targeted indexes to optimize critical query paths:

| Collection | Index | Type | Purpose |
|-----------|-------|------|---------|
| `errors` | `(projectId, hash)` | Unique compound | Fast upsert for error grouping — the most performance-critical operation |
| `projects` | `userId` | Single field | Fast project listing per user |
| `projects` | `projectKey` | Unique | SDK log validation lookup by project key |
| `projects` | `repoUrl` | Unique | Prevent duplicate project registrations |
| `authproviders` | `(provider, providerId)` | Unique compound | OAuth provider lookup during login |
| `authproviders` | `userId` | Single field | Find auth providers for a user |
| `users` | `email` | Unique, sparse | Prevent duplicate users; sparse allows null emails |

The `(projectId, hash)` compound index on `errors` is especially critical — it supports the atomic `findOneAndUpdate` upsert that happens on every single log ingestion, making it an O(log n) operation even with millions of error groups.

---

## 23. How does GitHub OAuth authentication work?

The OAuth flow spans the API auth feature and the frontend callback page:

**Step 1 — Initiate (`GET /api/v1/auth/github`)**
1. Generate a cryptographic random `state` token (24 bytes hex) for CSRF protection.
2. Determine the redirect origin — check if the frontend passed `redirect_origin` query param, validate it against `CORS_ORIGIN` allowlist, fall back to `FRONTEND_URL`.
3. Set two HTTP-only cookies: `github_oauth_state` (state token) and `github_redirect_origin` (where to send the user back).
4. Redirect the user to GitHub's authorization URL with `client_id` and `scope: "user:email"`.

**Step 2 — GitHub redirects back (`GET /api/v1/auth/github/callback`)**
1. Read the `code` and `state` from query parameters.
2. Verify `state` matches the cookie (CSRF check).
3. Exchange the `code` for a GitHub access token via `POST https://github.com/login/oauth/access_token`.
4. Fetch the user's GitHub profile (`GET https://api.github.com/user`).
5. If email is private, fetch email list (`GET https://api.github.com/user/emails`) and find the primary verified email.
6. Find or create a `User` document by email.
7. Find or create an `AuthProvider` document linking the user to their GitHub ID.
8. Encrypt the GitHub access token using AES-256-GCM and store it.
9. Generate a JWT with `{ userId }` payload, 7-day expiry.
10. Redirect to `{frontendUrl}/auth/callback?token={jwt}`.

**Step 3 — Frontend callback (`/auth/callback`)**
1. The callback page reads the `token` query parameter.
2. Stores it in localStorage via `setToken()`.
3. Redirects to the dashboard.

---

## 24. How is the JWT token lifecycle managed?

- **Generation** — JWTs are created during GitHub OAuth callback with `jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" })`.
- **Transmission** — the token is passed to the frontend as a URL query parameter during the OAuth redirect, then stored in `localStorage`.
- **Usage** — every authenticated API request includes the token in the `Authorization: Bearer <token>` header.
- **Verification** — the `isAuthenticated` middleware calls `jwt.verify()` to decode the token and extract `userId`, which is attached to `req.userId`.
- **Expiration** — tokens expire after 7 days. There is no refresh token mechanism; the user must re-authenticate via GitHub.
- **Revocation** — on the client side, `clearToken()` removes the token from `localStorage`. The API detects expired tokens and returns `401`, which triggers `clearToken()` automatically.

---

## 25. How are GitHub access tokens stored securely?

GitHub access tokens are encrypted at rest using **AES-256-GCM** authenticated encryption:

```ts
const encryptToken = (token: string) => {
  const key = crypto.createHash("sha256").update(JWT_SECRET).digest();  // 256-bit key from JWT_SECRET
  const iv = crypto.randomBytes(12);                                    // Random 12-byte IV
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();                                  // 16-byte authentication tag
  return [iv.toString("base64"), authTag.toString("base64"), encrypted.toString("base64")].join(":");
};
```

**Key properties:**
- The encryption key is derived from `JWT_SECRET` via SHA-256, so a single secret protects both JWTs and stored tokens.
- Each encryption uses a unique random IV, so encrypting the same token twice produces different ciphertexts.
- The GCM authentication tag prevents tampering — any modification to the ciphertext will cause decryption to fail.
- The stored format is `iv:authTag:ciphertext` (Base64-encoded, colon-separated).

---

## 26. How does the `isAuthenticated` middleware work?

The [`isAuthenticated`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/middleware/protect.ts) middleware is a standard Express `RequestHandler`:

1. Reads the `Authorization` header.
2. Checks it starts with `"Bearer "`.
3. Extracts the token after `"Bearer "`.
4. Verifies the token using `jwt.verify(token, JWT_SECRET)`.
5. Checks the decoded payload contains a `userId`.
6. Attaches `req.userId = decoded.userId` for downstream handlers.
7. Returns `401 Unauthorized` on any failure.

The middleware is applied to all `ProjectRouter`, `ErrorRouter`, and `GET LogsRouter` routes. The `POST /api/v1/logs` (SDK ingest) endpoint intentionally bypasses this middleware.

---

## 27. What is the StackPilot SDK?

The StackPilot SDK (`stackpilot-sdk-satej`) is a **lightweight, zero-dependency TypeScript library** published on npm that captures browser errors and sends them to the StackPilot API.

**Key characteristics:**
- **Zero dependencies** — no external packages; uses only the browser's native `fetch` API.
- **~5 KB** source code (two files: `index.ts` and `auto.ts`).
- **Non-breaking** — all network errors are silently caught; the SDK never throws exceptions that could break the host app.
- **Dual entry points** — `stackpilot-sdk-satej` (main) and `stackpilot-sdk-satej/auto` (zero-config).
- **Configurable** — supports custom endpoints, debug mode, and enable/disable toggles.
- **Cleanup-friendly** — `init()` returns a cleanup function that restores `window.onerror` and removes event listeners.

---

## 28. What are all the ways to install and initialize the SDK?

The SDK supports **five initialization methods**:

### Method 1 — Quick Init (recommended)
```ts
import { init } from "stackpilot-sdk-satej";
init("YOUR_PROJECT_KEY");
```

### Method 2 — Full Options Init
```ts
import { initLogger } from "stackpilot-sdk-satej";
initLogger({
  projectKey: "YOUR_PROJECT_KEY",
  endpoint: "https://custom-api.com/api/v1/logs",
  enabled: true,
  debug: true,
});
```

### Method 3 — Script Tag (zero JS code)
```html
<script src="https://unpkg.com/stackpilot-sdk-satej" data-project-key="YOUR_PROJECT_KEY"></script>
```

### Method 4 — Auto Module with Meta Tag
```html
<meta name="stackpilot-key" content="YOUR_PROJECT_KEY" />
```
```ts
import "stackpilot-sdk-satej/auto";
```

### Method 5 — Auto Module with Global Variable
```ts
window.__STACKPILOT_PROJECT_KEY__ = "YOUR_PROJECT_KEY";
import "stackpilot-sdk-satej/auto";
```

---

## 29. What data does the SDK capture and send?

The SDK sends an `ErrorPayload` via `POST` to the ingestion endpoint:

```json
{
  "projectKey": "a1b2c3d4e5f6...",
  "message": "Cannot read properties of undefined (reading 'map')",
  "stack": "TypeError: Cannot read properties of undefined...\n    at App.tsx:42:15\n    ...",
  "route": "https://myapp.com/dashboard/settings",
  "timestamp": "2026-05-25T03:45:00.000Z"
}
```

| Field | Source | Limits |
|-------|--------|--------|
| `projectKey` | Provided during `init()` | Trimmed, must be non-empty |
| `message` | `error.message`, stringified if non-Error | Truncated to 2,000 chars |
| `stack` | `error.stack` (if available) | Truncated to 20,000 chars |
| `route` | `window.location.href` at time of capture | — |
| `timestamp` | `new Date().toISOString()` at time of capture | — |

**What triggers capture:**
- `window.onerror` — all uncaught runtime errors.
- `window.addEventListener("unhandledrejection")` — unhandled Promise rejections.
- Manual calls to `logError(error)` or `captureError(error)`.

**Safety features:**
- `keepalive: true` on `fetch()` so requests survive page unloads.
- All errors in `sendLog` are caught — the SDK never breaks the host app.
- Debug warnings are only shown when `debug: true` is configured.

---

## 30. How does the SDK auto-init work from a `<script>` tag?

When the SDK is loaded via a `<script>` tag, the auto-init code at the bottom of [`sdk/index.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/sdk/index.ts#L222-L233) executes:

```ts
if (typeof document !== "undefined" && document.currentScript) {
  const script = document.currentScript as HTMLScriptElement;
  const key = script.getAttribute("data-project-key");
  if (key) {
    init(key, {
      endpoint: script.getAttribute("data-endpoint") || undefined,
      debug: script.getAttribute("data-debug") === "true",
    });
  }
}
```

**How it works:**
1. Checks that `document.currentScript` exists (it's only available during synchronous script execution, not in modules or deferred scripts).
2. Reads `data-project-key` from the script element.
3. Optionally reads `data-endpoint` and `data-debug` attributes.
4. Calls `init()` with the extracted configuration.

This allows zero-code setup for simple websites.

---

## 31. What is the `auto` entry point?

The [`sdk/auto.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/sdk/auto.ts) is a **side-effect-only module** designed for framework environments where `document.currentScript` doesn't work (e.g., ES modules, bundled code):

```ts
import "stackpilot-sdk-satej/auto";
```

It reads the project key from two sources (checked in order):

1. **Global variable**: `window.__STACKPILOT_PROJECT_KEY__`
2. **Meta tag**: `<meta name="stackpilot-key" content="..." />`

If a key is found, it calls `init(key)` automatically. If no key is found, initialization is silently skipped.

This is exposed as a separate export map entry in `package.json`:
```json
"./auto": { "types": "./dist/auto.d.ts", "require": "./dist/auto.js", "default": "./dist/auto.js" }
```

---

## 32. How does a log go from SDK to database?

The complete log ingestion pipeline:

```
SDK → fetch POST → [Express] → processLogHandler → addLogJob(data)
                                                        │
                                                        ├── If Redis UP: enqueue to BullMQ → logWorker → processLog()
                                                        └── If Redis DOWN: processLog() (fire-and-forget, respond 202)
```

Inside `processLog()`:
1. **Validate** — check projectKey, message, stack, route types and lengths.
2. **Find project** — `ProjectModel.findOne({ projectKey }).select("_id").lean()`.
3. **Generate hash** — `MD5(normalizedMessage + route + firstStackLine)` for deduplication.
   - `normalizedMessage` replaces all digits with `{id}` to group errors like "User 123 not found" and "User 456 not found" together.
4. **Upsert error group** — atomic `ErrorModel.findOneAndUpdate` with:
   - `$inc: { count: 1 }`
   - `$set: { lastSeenAt, message, route }`
   - `$setOnInsert: { aiAnalyzed: "pending" }`
   - `$addToSet: { affectedRoutes: route }`
5. **Create log entry** — `LogModel.create(...)` linked to the error group.
6. **Trigger AI** — if `aiAnalyzed` was "pending", lock it to "processing" and run background analysis.

---

## 33. What is the BullMQ queue and how does it work?

BullMQ is a Redis-backed **job queue** used to decouple log ingestion from processing:

**Queue** ([`apps/api/src/lib/queue.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/lib/queue.ts)):
- Queue name: `"log-ingestion"`
- Default job options:
  - `attempts: 3` — retry up to 3 times on failure.
  - `backoff: { type: "exponential", delay: 1000 }` — 1s, 2s, 4s retry delays.
  - `removeOnComplete: true` — clean up successful jobs.
  - `removeOnFail: false` — keep failed jobs for debugging.
- Queueing has a **2.5 second timeout** (`QUEUE_ADD_TIMEOUT_MS`) to prevent blocking the HTTP response.

**Worker** ([`apps/api/src/workers/log.worker.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/workers/log.worker.ts)):
- Concurrency: **5** — processes up to 5 logs simultaneously.
- On success: logs the project key.
- On failure: re-throws to let BullMQ retry with exponential backoff.
- Lifecycle events are logged: `ready`, `active`, `completed`, `failed`, `error`, `closed`, `drained`.

**Why BullMQ?** — without a queue, each `POST /api/v1/logs` would block until MongoDB writes and AI analysis complete. With BullMQ, the API responds immediately (200 "queued") and processing happens asynchronously.

---

## 34. What happens if Redis / BullMQ is unavailable?

StackPilot is designed for **graceful degradation** when Redis is down:

| Feature | With Redis | Without Redis |
|---------|-----------|---------------|
| Log ingestion | Queued via BullMQ, response 200 | Processed synchronously in background (fire-and-forget), response 202 |
| Rate limiting | Redis-backed distributed store | In-memory store (per-process, not shared across instances) |
| AI caching | SHA-256 hashed results cached for 7 days | Cache is skipped; every identical error triggers a new AI call |
| Socket.IO | Works normally | Works normally (Socket.IO doesn't depend on Redis in this setup) |

The key fallback logic in `processLogHandler`:
```ts
const queued = await addLogJob(data);
if (queued) {
  res.status(200).json({ message: "Log queued successfully" });
  return;
}
// Fallback: process directly without blocking the response
processLog(data).catch(console.error);
res.status(202).json({ message: "Log accepted for background processing" });
```

Redis connection creation returns `null` when `REDIS_URL` is unset, and all consumers check for `null` before attempting operations.

---

## 35. How are incoming errors grouped together?

Error grouping uses a **deterministic hashing strategy** to identify whether two error events represent "the same" underlying bug:

```ts
// Normalize: replace all digits with {id}
const cleanMessage = message.replace(/\d+/g, "{id}");

// Use only the first stack frame (most specific to the error location)
const stackLine = stack?.split("\n")[1] || "";

// Generate a stable MD5 hash
const hashKey = crypto.createHash("md5")
  .update(`${cleanMessage}${route || ""}${stackLine}`)
  .digest("hex");
```

**Why this works:**
1. **Message normalization** — `"User 123 not found"` and `"User 456 not found"` both become `"User {id} not found"`, grouping them as the same error type.
2. **Route inclusion** — the same error message on different routes creates separate groups, since they likely have different root causes.
3. **First stack frame** — the first line after the error message in the stack trace identifies the exact code location (file + line + column). Including only the first frame prevents grouping issues from framework/library code deeper in the stack.
4. **Atomic upsert** — `ErrorModel.findOneAndUpdate({ projectId, hash }, ..., { upsert: true })` ensures that concurrent logs for the same error group don't create duplicates.

---

## 36. What is the ErrorGroup schema and what does each field mean?

| Field | Type | Purpose |
|-------|------|---------|
| `projectId` | ObjectId (indexed) | Links the error group to its owning project |
| `hash` | String | MD5 hash for deduplication (unique per project via compound index) |
| `message` | String | Latest error message (updated on each occurrence) |
| `route` | String | Latest route where the error occurred |
| `affectedRoutes` | [String] | Set of all unique routes where this error has been seen |
| `count` | Number | Total number of times this error has occurred |
| `lastSeenAt` | Date | Timestamp of the most recent occurrence |
| `cause` | String | AI-generated root cause description |
| `fix` | [String] | AI-generated list of actionable fix steps |
| `type` | Enum: frontend/backend/fullstack | AI-classified error domain |
| `reasoning` | String | AI-generated technical explanation of the error flow |
| `severity` | Enum: low/medium/high | AI-classified severity level |
| `aiAnalyzed` | Enum: pending/processing/done | State machine tracking AI analysis status |

The `aiAnalyzed` field acts as a **state machine** to coordinate asynchronous AI analysis across concurrent requests (see Q49).

---

## 37. How does AI-powered root-cause analysis work?

AI analysis is orchestrated by [`ai.service.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/features/error-group/ai.service.ts):

1. **Trigger** — when a new error group is created (first occurrence), the system atomically locks the group by setting `aiAnalyzed` from `"pending"` to `"processing"`.
2. **Cache check** — computes a SHA-256 hash of `(route + message + stack)` and checks Redis for a cached result (TTL: 7 days).
3. **Prompt construction** — builds a system prompt instructing the AI to act as a "Senior SRE and Full-Stack Engineer" and return strict JSON with: `type`, `reasoning`, `cause`, `fix[]`, `severity`.
4. **Model call** — calls `callModel()` which tries Gemini first, then OpenRouter (see Q39).
5. **Response parsing** — strips markdown fences, extracts the first `{...}` JSON block, normalizes and validates all fields.
6. **Cache storage** — stores the validated result in Redis for 7 days.
7. **Database update** — saves the analysis fields to the `ErrorGroup` document, sets `aiAnalyzed: "done"`.
8. **Real-time push** — emits `analysis_updated` via Socket.IO.
9. **Fallback** — if all AI calls fail, returns a structured fallback response with manual inspection suggestions. The system **never throws** — callers always receive a valid `AnalysisResult`.

---

## 38. What AI providers and models are supported?

### Primary: Google Gemini (Direct REST API)
| Model | Characteristics |
|-------|----------------|
| `gemini-2.0-flash` | Fast, excellent JSON adherence (tried first) |
| `gemini-1.5-flash` | Reliable fallback |
| `gemini-1.5-pro` | Highest quality, tried last |

### Fallback: OpenRouter
| Model | Characteristics |
|-------|----------------|
| `deepseek/deepseek-chat` (DeepSeek-V3) | Excellent reasoning |
| `qwen/qwen-2.5-72b-instruct` | Strong JSON adherence |
| `openrouter/auto` | OpenRouter's automatic routing |

**API Key Priority:**
1. `GEMINI_API_KEY` — enables direct Gemini calls.
2. `OPENROUTER_API_KEY` — enables OpenRouter fallback.
3. `GROK_API_KEY` — legacy alternative for OpenRouter endpoint.

At least one key must be configured, or the server won't start.

---

## 39. How does the multi-model fallback chain work?

The [`callModel()`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/lib/geminiClient.ts#L175-L260) function implements a comprehensive fallback strategy:

```
For each provider (Gemini → OpenRouter):
  For each model in the provider's list:
    Try with JSON mode ON  →  if success, return
    Try with JSON mode OFF →  if success, return
    (if AbortError, stop trying this provider)
```

**Details:**
1. **Gemini first** — tries each of the 3 Gemini models with JSON mode on, then off (6 total attempts).
2. **OpenRouter fallback** — if Gemini is unavailable or all models fail, tries 3 OpenRouter models × 2 JSON modes (6 more attempts).
3. **JSON mode toggle** — some models support native `responseMimeType: "application/json"` (Gemini) or `response_format: { type: "json_object" }` (OpenRouter). If JSON mode fails, the same model is retried without it.
4. **Abort signal** — a 30-second global timeout (`MODEL_TIMEOUT_MS`) uses an `AbortController`. If any attempt is aborted, the remaining attempts for that provider are skipped.
5. **Error tracking** — every failure is logged with the model name, JSON mode, and reason. If all attempts fail, the error message includes a complete list of all failures.

**Maximum attempts**: up to 12 model calls (6 Gemini + 6 OpenRouter) before giving up. In practice, `gemini-2.0-flash` with JSON mode succeeds on the first try in most cases.

---

## 40. How is the AI response parsed and validated?

The response goes through two stages:

### Stage 1: `parseModelResponse(raw)`
```ts
const cleaned = raw.replace(/```json\s*|```\s*/g, "").trim();  // Strip markdown fences
const match = cleaned.match(/\{[\s\S]*\}/);                     // Extract first JSON block
return match ? JSON.parse(match[0]) : null;
```
This handles models that wrap JSON in markdown code fences or add preamble text.

### Stage 2: `normalizeAnalysis(data)`
Validates and coerces each field:
- **`type`** — must be `"frontend"`, `"backend"`, or `"fullstack"`. Defaults to `"fullstack"`.
- **`severity`** — must be `"low"`, `"medium"`, or `"high"`. Defaults to `"medium"`.
- **`fix`** — coerced to `string[]`. Accepts arrays or single strings.
- **`reasoning`** and **`cause`** — must be strings. If missing, returns `null` (triggers fallback).
- **`fix` must have at least one entry** — empty arrays cause the validation to fail.

If validation fails, the system returns a structured fallback response rather than throwing.

---

## 41. How is AI analysis cached?

AI analysis results are cached in Redis to avoid redundant API calls for identical errors:

**Cache key generation:**
```ts
const input = `route:${route ?? ""}|msg:${message}|stack:${stack ?? ""}`;
const hash = crypto.createHash("sha256").update(input).digest("hex");
const key = `ai-cache:${hash}`;
```

**Cache behavior:**
- **TTL**: 7 days (`AI_CACHE_TTL_SECONDS = 7 * 24 * 60 * 60`).
- **Hit**: returns the cached `AnalysisResult` immediately, skipping all AI calls.
- **Miss**: calls the AI, then stores the validated result via `redisSetEx`.
- **Graceful**: Redis read/write errors are caught and logged; they never prevent analysis from completing.

**Why SHA-256?** The cache key is based on the full error context (route, message, and stack), so a different stack trace for the same error message creates a different cache entry. SHA-256 keeps the key a fixed length regardless of input size.

---

## 42. How does Socket.IO power real-time updates?

Socket.IO is used for a single but critical purpose: **pushing AI analysis results to the dashboard in real-time**.

**Architecture:**
```
┌──────────────┐   join_project(projectId)   ┌────────────────┐
│  Dashboard   │ ──────────────────────────▶ │  Socket.IO     │
│  (Client)    │                             │  Server         │
│              │ ◀────────────────────────── │  (io instance)  │
│              │   analysis_updated          │                  │
└──────────────┘                             └────────────────┘
```

**Server setup** ([`socket.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/lib/socket.ts)):
- Initialized with the same HTTP server as Express.
- CORS is configured using the same restricted CORS options as the API.
- On connection, clients can join project-specific rooms via `join_project`.
- `emitAnalysisUpdate(projectId, data)` broadcasts to the project's room.

**Event flow:**
1. Dashboard opens → connects to Socket.IO server.
2. User navigates to a project → client emits `join_project(projectId)`.
3. AI analysis completes for an error in that project → server calls `emitAnalysisUpdate()`.
4. All clients in the room receive `analysis_updated` with `{ errorGroupId, aiData }`.
5. Dashboard updates the error group's analysis without a page refresh.

---

## 43. What rate limiting strategies are in place?

StackPilot implements **three layers** of rate limiting:

### Layer 1: Global API Rate Limiter
- **Scope**: all `/api` routes.
- **Limit**: 100 requests per 15 minutes per IP.
- **Backend**: Redis store (or in-memory fallback).
- **Library**: `express-rate-limit` + `rate-limit-redis`.

### Layer 2: Log Ingestion Rate Limiter
- **Scope**: `POST /api/v1/logs` only.
- **Limit**: 120 requests per 60 seconds.
- **Key**: project key if present, otherwise IP address.
- **Backend**: In-memory `Map` with periodic cleanup (every 60 seconds).
- **Implementation**: Custom `createRateLimiter()` using a sliding window bucket approach.

### Layer 3: AI Analysis Rate Limiter
- **Scope**: `POST /api/v1/error/analyze`.
- **Limit**: 10 requests per 60 seconds per IP.
- **Backend**: Redis store (or in-memory fallback).

All rate limiters use `passOnStoreError: true` to fail open — if the rate limit store is unavailable, requests are allowed through rather than blocking all traffic.

---

## 44. How is input validated on the log ingestion endpoint?

Input validation happens at **two levels**:

### Level 1: Controller (`processLogHandler`)
Quick validation before queueing:
```ts
if (!data.projectKey || typeof data.projectKey !== "string") {
  res.status(400).json({ success: false, message: "Invalid projectKey" });
  return;
}
```

### Level 2: Service (`processLog`)
Thorough validation during processing:
| Field | Rule |
|-------|------|
| `projectKey` | Must be a non-empty string |
| `message` | Must be a non-empty string, max 2,000 chars |
| `stack` | Optional, but if present must be string, max 20,000 chars |
| `route` | Optional, but if present must be string, max 2,000 chars |
| `timestamp` | Parsed as a Date; falls back to `new Date()` if invalid or missing |
| `projectKey` validity | Must correspond to an existing project in the database |

The two-level approach allows the controller to respond quickly (rejecting obviously bad requests before queueing), while the service performs full validation during background processing.

---

## 45. How is the system deployed in production?

StackPilot is deployed on **Render**:

- **API**: deployed at `https://stackpilot-oiys.onrender.com` as a Node.js service.
- **Frontend**: typically deployed on **Vercel** as a Next.js app.
- **Database**: MongoDB Atlas (cloud-hosted MongoDB).
- **Redis**: Upstash (serverless Redis) — the code includes specific Upstash optimizations (TLS via `rediss://`, keepalive, READONLY error handling).
- **SDK**: published to npm as `stackpilot-sdk-satej`, hosted on unpkg CDN for script tag usage.

**Deployment commands:**
```sh
# API
pnpm --filter api build  →  tsc -b
node dist/index.js

# Web
pnpm --filter web build  →  next build
pnpm --filter web start  →  next start

# SDK
pnpm --filter stackpilot-sdk-satej build  →  tsc
npm publish --access public
```

---

## 46. What environment variables are required?

### API (`apps/api/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No (default: 5000) | HTTP server port |
| `MONGO_URI` | **Yes** | MongoDB connection string |
| `JWT_SECRET` | **Yes** | Secret for JWT signing and token encryption |
| `GITHUB_CLIENT_ID` | **Yes** | GitHub OAuth App client ID |
| `GITHUB_CLIENT_SECRET` | **Yes** | GitHub OAuth App client secret |
| `GEMINI_API_KEY` | **One AI key required** | Google Gemini API key |
| `OPENROUTER_API_KEY` | **One AI key required** | OpenRouter API key (fallback) |
| `GROK_API_KEY` | No | Legacy fallback for OpenRouter |
| `REDIS_URL` | No (degrades gracefully) | Redis connection URL (`rediss://` for TLS) |
| `FRONTEND_URL` | **Yes** | Primary frontend origin (for CORS and OAuth redirect) |
| `CORS_ORIGIN` | No | Additional allowed origins (comma-separated) |

### Frontend (`apps/web/.env.local`)

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | No (defaults to production) | API base URL |
| `NEXT_PUBLIC_SOCKET_URL` | No (derived from API URL) | Socket.IO server URL |

---

## 47. How does graceful shutdown work?

The server registers a `SIGTERM` handler for clean shutdown during Render deployments:

```ts
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('[Server] HTTP server closed');
    process.exit(0);
  });
  // Force shutdown after 30 seconds
  setTimeout(() => {
    console.error('[Server] Forced shutdown after 30s timeout');
    process.exit(1);
  }, 30000);
});
```

**Behavior:**
1. On `SIGTERM` (sent by Render during deployments), stop accepting new connections.
2. Wait for in-flight requests to complete.
3. Exit cleanly with code 0.
4. If requests don't complete within 30 seconds, force exit with code 1.

**Note**: BullMQ workers and Redis connections are not explicitly closed in this handler. The forced 30-second timeout ensures the process doesn't hang if connections don't close naturally.

---

## 48. How does the ownership model prevent cross-user data access?

StackPilot enforces strict **per-user data isolation** through a consistent ownership verification pattern:

**Every service function that returns data checks ownership:**
```ts
// Example from project.service.ts
const project = await ProjectModel.findOne({
  _id: projectObjectId,
  userId: userObjectId  // ← ownership check
}).lean();

if (!project) throw new Error("Project not found or access denied");
```

**The ownership chain:**
```
User → owns → Project → owns → ErrorGroup → owns → Log
```

1. **Projects**: queried with `{ userId: req.userId }` — users can only see their own projects.
2. **Error Groups**: the service first verifies the user owns the project (`findOne({ _id: projectId, userId })`), then queries errors for that project.
3. **Logs**: fetched by `errorGroupId`, but the controller verifies the user owns the parent project.
4. **AI Analysis**: the `analyzeErrorHandler` checks project ownership before running analysis.
5. **Project Deletion**: cascade-deletes all related `Logs` and `ErrorGroups` using `Promise.all([LogModel.deleteMany, ErrorModel.deleteMany, ProjectModel.deleteOne])`.

The error messages are intentionally vague ("Project not found or access denied") to prevent information leakage about other users' projects.

---

## 49. What is the `aiAnalyzed` state machine and why does it exist?

The `aiAnalyzed` field is a simple **three-state machine** that prevents duplicate AI analysis:

```
                  ┌─────────┐
     (first log)  │ pending │
                  └────┬────┘
                       │ atomic findOneAndUpdate
                       │ { aiAnalyzed: "pending" } → "processing"
                  ┌────▼────────┐
                  │ processing  │
                  └────┬────────┘
                       │
              ┌────────┼────────┐
              │                 │
         (success)          (failure)
              │                 │
        ┌─────▼─────┐    ┌─────▼─────┐
        │   done     │    │  pending   │  ← rollback for retry
        └───────────┘    └───────────┘
```

**Why it exists**: When a new error group is created, the first log triggers AI analysis. But before the analysis completes (which takes 5-30 seconds), additional identical errors may arrive and try to trigger analysis again. Without the state machine, this would result in multiple concurrent AI calls for the same error.

**How it works:**
1. Error group is created with `aiAnalyzed: "pending"` (via `$setOnInsert`).
2. The first log to arrive atomically transitions from `"pending"` → `"processing"`:
   ```ts
   const lock = await ErrorModel.findOneAndUpdate(
     { _id: errorGroup._id, aiAnalyzed: "pending" },
     { $set: { aiAnalyzed: "processing" } }
   );
   ```
3. Only the request that successfully acquired the lock (`lock !== null`) runs the AI analysis.
4. On success: transitions to `"done"` and stores the results.
5. On failure: rolls back to `"pending"` so a future log can retry.

This is effectively an **optimistic lock** using MongoDB's atomic operations.

---

## 50. What are the system's current limitations and potential improvements?

### Current Limitations

| Area | Limitation |
|------|-----------|
| **Auth** | Only GitHub OAuth — no Google, GitLab, email/password options |
| **Token refresh** | No refresh tokens; users must re-authenticate after 7 days |
| **Multi-tenancy** | No team or organization model; projects are strictly per-user |
| **Search** | No full-text search across error messages or stack traces |
| **Pagination** | Error groups are hard-limited to 50 per project; no cursor pagination |
| **Testing** | Minimal test coverage (only `ai.service.test.ts` and `geminiClient.test.ts`) |
| **Monitoring** | No health metrics or observability beyond console logs |
| **SDK scope** | Browser-only; no Node.js/server-side error capture |
| **Source maps** | No source map upload or stack trace decompilation |
| **Alerting** | No email/Slack/webhook notifications for new errors or severity thresholds |
| **Log retention** | No automatic cleanup or TTL; log volume grows indefinitely |
| **Horizontal scaling** | Socket.IO doesn't use a Redis adapter, so real-time updates are per-process only |

### Potential Improvements

1. **Source map support** — upload source maps during build, deobfuscate minified stack traces on the server.
2. **Team/org model** — add organizations with role-based access control (admin, member, viewer).
3. **Alerting** — webhook and email notifications when new high-severity errors appear or error counts spike.
4. **Log retention policies** — configurable TTL with automatic cleanup via MongoDB TTL indexes.
5. **Node.js SDK** — capture server-side errors with Express/Fastify middleware.
6. **Redis adapter for Socket.IO** — enable real-time updates across multiple API instances.
7. **Full-text search** — MongoDB Atlas Search or Elasticsearch for querying errors by stack trace content.
8. **Error resolution workflow** — mark errors as resolved/ignored, reopen if they recur.
9. **Performance metrics** — add request latency, AI call duration, and queue depth monitoring.
10. **Batch SDK** — buffer errors in the SDK and send them in batches to reduce network requests.

---

# Deep Dive: Component Explanations

This section goes beyond individual Q&As and explains each major technology component from the ground up — what it does, how it works internally, why it was chosen, and how it connects to the rest of the system.

---

## 51. The Browser SDK — How does it actually capture and ship errors?

### What it is

The SDK (`stackpilot-sdk-satej`) is a small TypeScript library that runs **inside your users' browsers**. Think of it as a silent observer — it installs itself on the page, listens for errors, and quietly sends them to the StackPilot API without affecting the user experience.

### How it works internally

**File**: [`sdk/index.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/sdk/index.ts) (~234 lines)

The SDK is a singleton with a simple lifecycle:

```
init(projectKey) → installs hooks → error happens → logError() → sendLog() → fetch POST
```

**1. Initialization (`init` / `initLogger`)**

When you call `init("YOUR_KEY")`, the SDK:
- Stores the configuration in a module-level `config` variable (project key, endpoint, debug flag).
- Normalizes the endpoint URL (trims whitespace).
- Saves a reference to the existing `window.onerror` handler (so it can restore it later).
- **Replaces `window.onerror`** with its own handler that calls `logError()` first, then calls the original handler.
- **Adds a `unhandledrejection` listener** on `window` to catch Promise rejections.
- Returns a `resetLogger` cleanup function.

```ts
// The actual hooks installed by initLogger:
window.onerror = (message, source, line, column, error) => {
  logError(error || new Error(`${message} at ${source}:${line}:${column}`));
  if (typeof previousOnError === "function") {
    return previousOnError(message, source, line, column, error);
  }
  return false;
};

window.addEventListener("unhandledrejection", (event) => {
  logError(event.reason);
});
```

**2. Error normalization (`toErrorDetails`)**

The SDK accepts `unknown` inputs (not just `Error` objects). It normalizes them:
- `Error` instance → extracts `error.message` and `error.stack`.
- `string` → uses the string as the message.
- Anything else → `JSON.stringify()` as the message.
- Fallback → `"Unknown error"`.

Both message (2,000 chars) and stack (20,000 chars) are **truncated** to prevent oversized payloads.

**3. Sending (`sendLog`)**

The log is sent via the browser's native `fetch()` API:
```ts
await fetch(endpoint, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
  keepalive: true,   // ← critical: ensures the request survives page unloads
});
```

**`keepalive: true`** is essential — without it, navigating away from the page or closing the tab would cancel in-flight error reports. With `keepalive`, the browser will finish sending the request even after the page is gone.

**4. Safety — the SDK never breaks your app**

The entire `sendLog` function is wrapped in a try-catch that silently swallows all errors:
```ts
try {
  await fetch(...);
} catch (error) {
  warn(error instanceof Error ? error.message : "Failed to send log.");
  // That's it. No throw. No re-throw. The host app is unaffected.
}
```

**5. Cleanup (`resetLogger`)**

Calling the returned cleanup function (or `resetLogger()` directly):
- Restores `window.onerror` to whatever it was before.
- Removes the `unhandledrejection` event listener.
- Clears the internal config.

This is especially important in React (where useEffect cleanup runs on unmount) and testing environments.

### The `auto.ts` module

**File**: [`sdk/auto.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/sdk/auto.ts) (~53 lines)

This is a **side-effect module** — importing it (`import "stackpilot-sdk-satej/auto"`) automatically initializes the SDK by reading the project key from either:
1. `window.__STACKPILOT_PROJECT_KEY__` (global variable).
2. `<meta name="stackpilot-key" content="..." />` (HTML meta tag).

### Why it was built this way

- **Zero dependencies** — no Axios, no lodash, nothing. Just browser-native `fetch`. This keeps the bundle tiny and eliminates supply-chain risk.
- **Non-breaking by design** — the #1 rule of error monitoring SDKs is "never cause errors yourself". Every external call is wrapped in try-catch.
- **Framework-agnostic** — works in vanilla JS, React, Vue, Next.js, or any browser environment.

---

## 52. The Express API — How does the backend process everything?

### What it is

The API (`apps/api`) is a **Node.js server** built on Express 5 that serves as the brain of StackPilot. It handles:
- **Log ingestion** from the SDK.
- **Authentication** via GitHub OAuth.
- **Project management** (CRUD).
- **Error grouping and AI analysis**.
- **Real-time updates** via Socket.IO.

### How it works internally

**Entry point**: [`apps/api/src/index.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/index.ts)

**Startup sequence:**
```
Load .env → Create Express app → Init Socket.IO → Configure CORS → Mount routes
    → Validate env vars → Connect MongoDB → Validate AI config → Init rate limiters
    → Start listening → Register SIGTERM handler
```

**Feature-based architecture:**

The API uses a clean **4-file pattern** for each feature:

```
features/
├── auth/
│   ├── auth.model.ts       # Mongoose schemas (User, AuthProvider)
│   ├── auth.service.ts     # Business logic (OAuth exchange, JWT creation)
│   ├── auth.controller.ts  # HTTP handlers (req/res handling)
│   └── auth.routes.ts      # Express Router (route → controller mapping)
├── project/
│   ├── project.model.ts
│   ├── project.service.ts
│   ├── project.controller.ts
│   └── project.routes.ts
├── logs/
│   ├── logs.model.ts
│   ├── logs.service.ts
│   ├── logs.controller.ts
│   └── logs.routes.ts
└── error-group/
    ├── error.model.ts
    ├── error.service.ts     # Error group queries
    ├── ai.service.ts        # AI analysis orchestration
    ├── error.controller.ts
    └── error.routes.ts
```

**How a request flows through the API:**

```
HTTP Request
  → Express middleware (JSON parser, CORS)
  → Rate limiter
  → Route matching (/api/v1/logs, /api/v1/project, etc.)
  → Auth middleware (isAuthenticated) [if needed]
  → Controller (validates input, calls service)
  → Service (business logic, database operations)
  → Response (JSON envelope: { success, data/message })
```

**The shared library layer (`lib/`):**

| File | Purpose |
|------|---------|
| `geminiClient.ts` | Unified AI model caller (Gemini + OpenRouter) |
| `ioredis.ts` | Redis connection factory (4 separate connections) |
| `queue.ts` | BullMQ queue for log ingestion |
| `socket.ts` | Socket.IO initialization and event emitting |
| `cors.ts` | CORS policy factory (open for SDK, restricted for dashboard) |
| `aiConfig.ts` | AI provider key validation at startup |

**The split CORS design:**

The API serves two fundamentally different clients with a routing-level CORS decision:
```ts
app.use((req, res, next) => {
  const isLogIngest = req.path === "/api/v1/logs" 
    && (req.method === "POST" || req.method === "OPTIONS");
  isLogIngest ? openCors(req, res, next) : restrictedCors(req, res, next);
});
```
- **SDK ingest** (`POST /logs`) → `origin: "*"` (any website can send errors).
- **Dashboard API** (everything else) → restricted to `CORS_ORIGIN` / `FRONTEND_URL`.

**API response envelope:**

All endpoints return a consistent JSON structure:
```json
{ "success": true, "data": { ... } }
// or
{ "success": false, "message": "Error description" }
```

### Why Express 5

Express 5 was chosen because it supports `async/await` natively in route handlers — uncaught Promise rejections are automatically caught and forwarded to the error handler, eliminating the need for `express-async-errors` wrappers.

---

## 53. The Next.js Web Dashboard — How does the frontend work?

### What it is

The web dashboard (`apps/web`) is a **Next.js 16 application** with React 19 that provides the visual interface for monitoring errors, viewing AI analysis, and managing projects.

### How it works internally

**Framework**: Next.js 16 with **App Router** (file-system based routing under `app/`).

**Page structure:**
```
app/
├── page.tsx                    # Landing / home page
├── layout.tsx                  # Root layout
├── globals.css                 # Global styles (Tailwind v4)
├── error.tsx                   # Global error boundary
├── not-found.tsx               # 404 page
├── auth/
│   └── callback/
│       └── page.tsx            # OAuth callback handler
├── dashboard/
│   ├── page.tsx                # Main dashboard (project list, error views)
│   └── projects/
│       └── ...                 # Project-specific pages
└── components/
    ├── header.tsx              # Navigation header
    ├── footer.tsx              # Page footer
    ├── auth-actions.tsx        # Login/logout buttons
    ├── analytics-panel.tsx     # Error statistics overview
    ├── metric-card.tsx         # Individual stat display
    ├── skeleton.tsx            # Loading skeleton UI
    └── charts/
        └── ...                 # Recharts-based visualizations
```

**Authentication flow on the frontend:**

1. User clicks "Sign in with GitHub" → redirects to `{API_URL}/auth/github?redirect_origin={window.location.origin}`.
2. After GitHub OAuth, the API redirects to `/auth/callback?token=JWT_TOKEN`.
3. The callback page reads the token from the URL, stores it in `localStorage` via `setToken()`.
4. The `useAuthToken()` hook (built on `useSyncExternalStore`) detects the change and re-renders the app as authenticated.

**Data fetching with SWR:**

The dashboard uses **SWR** (stale-while-revalidate) for all API calls:
- **Automatic caching** — data is cached in memory and served instantly on revisit.
- **Background revalidation** — stale data is shown immediately while a fresh request runs in the background.
- **Error retry** — failed requests are automatically retried.
- **Focus revalidation** — data is refreshed when the user switches back to the tab.

**The API client (`lib/api.ts`):**

A central `request<T>()` function handles all API communication:
```ts
const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  // Auto-logout on 401
  if (response.status === 401) { clearToken(); throw new Error("Session expired"); }
  // Parse envelope
  const payload = await response.json() as ApiEnvelope<T>;
  if (!payload.success) throw new Error(payload.message);
  return payload.data;
};
```

**Real-time updates:**

The dashboard connects to Socket.IO and joins a project-specific room:
```
Connect to SOCKET_BASE_URL → emit "join_project"(projectId) → listen for "analysis_updated"
```
When AI analysis completes on the backend, the dashboard receives the event and updates the error group's display without requiring a page refresh.

**UI stack:**

| Library | What it does |
|---------|--------------|
| **Tailwind CSS v4** | Utility-first CSS — all styling is done via class names |
| **Framer Motion** | Smooth page transitions, hover effects, loading animations |
| **Recharts** | Error trend charts, AI status breakdown, analytics graphs |
| **Lucide React** | Consistent SVG icon system (alert, check, settings, etc.) |
| **SWR** | Data fetching with caching, revalidation, and error handling |

### Why Next.js 16

- **App Router** — file-system routing with layouts, loading states, and error boundaries built-in.
- **React 19** — latest React with `useSyncExternalStore` for the auth hook.
- **Server/client split** — pages can be server-rendered for SEO while interactive components use `"use client"`.
- **Vercel deployment** — first-class deployment support with zero config.

---

## 54. The AI Service — How does the AI analysis pipeline actually work end-to-end?

### What it is

The AI service is the "brain" of StackPilot — it takes a raw error (message + stack trace + route) and produces a structured root-cause analysis using large language models (Gemini, DeepSeek, Qwen).

### How it works internally

The AI pipeline spans two files:
- [`ai.service.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/features/error-group/ai.service.ts) — orchestration, caching, prompt construction, response validation.
- [`geminiClient.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/lib/geminiClient.ts) — low-level HTTP calls to AI providers.

**Complete pipeline (every step):**

```
1. Error arrives → 2. Check API keys → 3. Check Redis cache → 4. Build prompt
    → 5. Call AI (Gemini first, OpenRouter fallback) → 6. Parse JSON response
    → 7. Validate schema → 8. Cache in Redis → 9. Store in MongoDB
    → 10. Push via Socket.IO → 11. Return result (or fallback)
```

**Step 1-2: Entry and key validation**
```ts
export const analyzeError = async (data: { message, stack?, route? }): Promise<AnalysisResult> => {
  // If no AI key at all → return a safe fallback, never throw
  if (!process.env.GEMINI_API_KEY && !process.env.GROK_API_KEY && !process.env.OPENROUTER_API_KEY) {
    return buildFallback(data, "No AI API key configured");
  }
```

**Step 3: Redis cache check**
```ts
const cacheKey = `ai-cache:${SHA256(route + message + stack)}`;
const cached = await redisGet(cacheKey);
if (cached) return JSON.parse(cached); // Cache hit — skip AI entirely
```

**Step 4: Prompt construction**

The system prompt instructs the AI to behave as a "Senior SRE and Full-Stack Engineer" and return strict JSON:
```json
{
  "type": "frontend | backend | fullstack",
  "reasoning": "Technical explanation of the full error flow",
  "cause": "The exact breaking point",
  "fix": ["Concrete step-by-step fix 1", "Concrete step-by-step fix 2"],
  "severity": "low | medium | high"
}
```

The user prompt provides the context:
```
Route: /dashboard/settings
Error: Cannot read properties of undefined (reading 'map')
Stack: TypeError: Cannot read properties of undefined...
    at SettingsPage.tsx:42:15
```

**Step 5: The multi-model fallback chain**

This is the most sophisticated part. `callModel()` tries up to **12 combinations**:

```
┌─── Gemini (if GEMINI_API_KEY set) ───────────────────────┐
│  gemini-2.0-flash  + JSON mode ON   → try                │
│  gemini-2.0-flash  + JSON mode OFF  → try                │
│  gemini-1.5-flash  + JSON mode ON   → try                │
│  gemini-1.5-flash  + JSON mode OFF  → try                │
│  gemini-1.5-pro    + JSON mode ON   → try                │
│  gemini-1.5-pro    + JSON mode OFF  → try                │
└──────────────────────────────────────────────────────────┘
           ↓ (all failed or key not set)
┌─── OpenRouter (if OPENROUTER_API_KEY set) ───────────────┐
│  deepseek/deepseek-chat    + JSON mode ON   → try        │
│  deepseek/deepseek-chat    + JSON mode OFF  → try        │
│  qwen/qwen-2.5-72b        + JSON mode ON   → try        │
│  qwen/qwen-2.5-72b        + JSON mode OFF  → try        │
│  openrouter/auto           + JSON mode ON   → try        │
│  openrouter/auto           + JSON mode OFF  → try        │
└──────────────────────────────────────────────────────────┘
```

Each attempt has a **30-second global timeout** via `AbortController`. If the timeout fires, remaining attempts for that provider are skipped.

**How Gemini is called (REST API v1beta):**
```ts
const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${key}`;
const body = {
  system_instruction: { parts: [{ text: systemPrompt }] },
  contents: [{ role: "user", parts: [{ text: userPrompt }] }],
  generationConfig: {
    temperature: 0.1,        // Low creativity — we want deterministic analysis
    maxOutputTokens: 800,
    responseMimeType: "application/json"  // Native JSON mode
  }
};
```

**How OpenRouter is called (OpenAI-compatible):**
```ts
const body = {
  model: "deepseek/deepseek-chat",
  messages: [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt }
  ],
  temperature: 0.1,
  max_tokens: 800,
  response_format: { type: "json_object" }  // JSON mode
};
```

**Step 6-7: Response parsing and validation**

AI models sometimes return JSON wrapped in markdown, or add preamble text. The parser handles this:
```ts
const cleaned = raw.replace(/```json\s*|```\s*/g, "").trim();  // Strip fences
const match = cleaned.match(/\{[\s\S]*\}/);                     // Extract first {...}
return match ? JSON.parse(match[0]) : null;
```

Then `normalizeAnalysis()` validates every field:
- `type` must be one of 3 values (defaults to `"fullstack"`).
- `severity` must be one of 3 values (defaults to `"medium"`).
- `fix` must be a non-empty array of strings.
- `reasoning` and `cause` must be strings.

**Step 8-11: Cache, persist, push, return**
```ts
// Cache for 7 days
await redisSetEx(cacheKey, 7 * 24 * 60 * 60, JSON.stringify(parsed));

// Store in MongoDB
await ErrorModel.findByIdAndUpdate(errorGroupId, {
  type, reasoning, cause, fix, severity, aiAnalyzed: "done"
});

// Push to dashboard
emitAnalysisUpdate(projectId, { errorGroupId, aiData });
```

**The fallback guarantee:**

`analyzeError()` **NEVER throws**. If everything fails, it returns:
```ts
{
  type: "fullstack",
  reasoning: "Automated analysis reached end of retry chain without a valid response.",
  cause: "<the actual failure reason>",
  fix: ["Manually inspect server logs for: ...", "Check AI provider status and API key validity."],
  severity: "medium"
}
```

This is critical because AI analysis runs in background jobs — a thrown exception would silently break the pipeline.

---

## 55. MongoDB & Mongoose — How does the data layer work?

### What it is

**MongoDB** is the primary database — a document-oriented NoSQL database that stores all of StackPilot's data (users, projects, error groups, individual logs). **Mongoose** is the ODM (Object Document Mapper) that provides schema definitions, validation, and a query API on top of MongoDB.

### How it works in StackPilot

**Connection:**
```ts
await mongoose.connect(process.env.MONGO_URI);  // Called once at startup
```

**Four collections and their relationships:**

```
users (1) ──→ (N) authproviders     (via userId)
users (1) ──→ (N) projects           (via userId)
projects (1) ──→ (N) errors          (via projectId)
projects (1) ──→ (N) logs            (via projectId)
errors (1) ──→ (N) logs              (via errorGroupId)
```

**Why MongoDB was chosen over PostgreSQL:**

1. **Schema flexibility** — error data is inherently semi-structured. Stack traces, route patterns, and AI analysis results vary widely. MongoDB's document model handles this naturally without migrations.
2. **Atomic upserts** — the most critical operation in StackPilot is the error grouping upsert:
   ```ts
   ErrorModel.findOneAndUpdate(
     { projectId, hash },
     { $inc: { count: 1 }, $set: { lastSeenAt, message }, $setOnInsert: { aiAnalyzed: "pending" } },
     { upsert: true, returnDocument: "after" }
   );
   ```
   This single atomic operation either creates a new error group OR increments the count of an existing one. In PostgreSQL, this would require an `INSERT ... ON CONFLICT DO UPDATE` which is less ergonomic with Mongoose-style ODMs.
3. **Write performance** — log ingestion can generate bursts of hundreds of writes per second. MongoDB's write-optimized engine handles this well.
4. **`.lean()`** — Mongoose's `.lean()` returns plain JavaScript objects instead of heavy Mongoose documents, which is used everywhere for read queries to improve performance.

**Key indexes and why they matter:**

| Index | Why it exists |
|-------|--------------|
| `errors: (projectId, hash)` unique | The most critical index — makes the upsert O(log n) instead of a full collection scan. Without this, every single log ingestion would be slow. |
| `projects: projectKey` unique | The SDK lookup — every incoming log does `findOne({ projectKey })`. Must be fast. |
| `projects: userId` | Listing all projects for a user on the dashboard. |
| `authproviders: (provider, providerId)` unique | OAuth login — finding the auth record for a GitHub user ID. |

**Mongoose `{ timestamps: true }`:**

Every schema uses this option, which automatically adds and maintains `createdAt` and `updatedAt` fields on every document. This provides audit trails without manual field management.

---

## 56. Redis & ioredis — How does the caching and pub-sub layer work?

### What it is

**Redis** is an in-memory key-value store that StackPilot uses for caching, rate limiting, and job queuing. **ioredis** is the Node.js Redis client library. StackPilot creates **four separate Redis connections**, each for a different purpose.

### How it works in StackPilot

**Connection management** ([`ioredis.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/lib/ioredis.ts)):

The system parses `REDIS_URL` and creates connections with Upstash-specific optimizations:

```ts
const baseRedisOptions = {
  lazyConnect: true,            // Don't connect until first command
  enableOfflineQueue: false,    // Fail fast instead of queueing during outages
  connectTimeout: 15_000,       // Upstash can be slower
  enableReadyCheck: false,      // Upstash compatibility
  keepAlive: 30_000,            // Prevent Upstash connection drops
  tls: redisUrl.protocol === "rediss:" ? { servername: redisUrl.hostname } : undefined,
  retryStrategy: (times) => Math.min(times * 500, 5000),  // Exponential backoff capped at 5s
};
```

**The four connections:**

| Name | Purpose | Special config |
|------|---------|----------------|
| `redisConnection` ("app") | AI cache reads/writes (`redisGet`, `redisSetEx`) | `commandTimeout: 10s` |
| `rateLimitRedisConnection` ("rate-limit") | Distributed rate limit counters | `commandTimeout: 30s`, `offlineQueue: true` |
| `bullQueueRedisConnection` ("bullmq-queue") | BullMQ producer (adding jobs) | `maxRetriesPerRequest: null` |
| `bullWorkerRedisConnection` ("bullmq-worker") | BullMQ consumer (processing jobs) | `maxRetriesPerRequest: null` |

**Why separate connections?** BullMQ requires `maxRetriesPerRequest: null` (infinite retries), which would be dangerous for the app connection (it could hang forever). Rate limiting needs `enableOfflineQueue: true` so commands are queued during brief outages. Each connection has tailored settings for its use case.

**AI caching in action:**

```ts
// Write: store AI result for 7 days
await redisConnection.setex("ai-cache:a1b2c3...", 604800, JSON.stringify(analysisResult));

// Read: check before calling AI
const cached = await redisConnection.get("ai-cache:a1b2c3...");
if (cached) return JSON.parse(cached);  // Skip AI call entirely
```

**Graceful degradation:**

Every Redis operation is wrapped in null-checks:
```ts
export const redisGet = async (key: string) => {
  if (!isRedisReady()) return null;  // Redis down → skip caching
  return redisConnection!.get(key);
};
```

If `REDIS_URL` is not set, all four connections return `null`, and the system falls back to:
- In-memory rate limiting.
- Synchronous log processing (no BullMQ).
- No AI caching (every identical error triggers a new AI call).

---

## 57. BullMQ — How does the background job system work?

### What it is

**BullMQ** is a Redis-backed job queue for Node.js. In StackPilot, it decouples the HTTP response ("your log was received") from the actual processing (validation, grouping, AI analysis), so the SDK gets a fast response and heavy work happens in the background.

### How it works in StackPilot

**The queue** ([`queue.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/lib/queue.ts)):

```ts
const logQueue = new Queue("log-ingestion", {
  connection: bullQueueRedisConnection,
  defaultJobOptions: {
    attempts: 3,                           // Retry up to 3 times
    backoff: { type: "exponential", delay: 1000 },  // 1s, 2s, 4s delays
    removeOnComplete: true,                // Clean up successful jobs
    removeOnFail: false,                   // Keep failed jobs for debugging
  },
});
```

**Adding a job (producer side):**

When the API receives a `POST /api/v1/logs`:
```ts
// In processLogHandler:
const queued = await addLogJob(data);
if (queued) {
  res.status(200).json({ message: "Log queued successfully" });  // Fast response
  return;
}
// Fallback if Redis is down:
processLog(data).catch(console.error);  // Fire-and-forget
res.status(202).json({ message: "Log accepted for background processing" });
```

The `addLogJob` function has a **2.5-second timeout** — if Redis is too slow to enqueue, it falls back to synchronous processing.

**Processing jobs (consumer side)** ([`log.worker.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/workers/log.worker.ts)):

```ts
const logWorker = new Worker("log-ingestion", async (job) => {
  await processLog(job.data);  // The same function used in the synchronous fallback
}, {
  connection: bullWorkerRedisConnection,
  concurrency: 5,  // Process up to 5 logs at once
});
```

**The lifecycle of a job:**

```
1. SDK sends POST /api/v1/logs
2. Controller adds job to "log-ingestion" queue → responds 200 immediately
3. Worker picks up the job (within milliseconds)
4. Worker calls processLog(job.data):
   a. Validate fields
   b. Find project by projectKey
   c. Hash the error for deduplication
   d. Upsert ErrorGroup in MongoDB
   e. Create Log document
   f. Trigger AI analysis (if new group)
5. If processLog succeeds → job removed from queue
6. If processLog fails → BullMQ retries (up to 3 times with exponential backoff)
7. If all retries fail → job stays in "failed" state for debugging
```

**Why BullMQ instead of processing inline?**

1. **Fast SDK response** — the SDK gets a 200 in ~10ms instead of waiting 500ms+ for MongoDB + AI.
2. **Retry logic** — if MongoDB has a brief hiccup, the job retries automatically.
3. **Concurrency control** — `concurrency: 5` prevents overwhelming MongoDB with 100 simultaneous writes.
4. **Observability** — failed jobs are preserved for debugging.
5. **Backpressure** — if the worker falls behind, jobs queue up in Redis rather than crashing the API.

---

## 58. Socket.IO — How does real-time communication work?

### What it is

**Socket.IO** is a library that enables real-time, bidirectional communication between the API server and the web dashboard. In StackPilot, it pushes AI analysis results to the dashboard the instant they're ready.

### How it works in StackPilot

**Server initialization** ([`socket.ts`](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/lib/socket.ts)):

```ts
import { Server as SocketIOServer } from "socket.io";

let io: SocketIOServer | null = null;

export const initializeSocket = (server: HTTPServer) => {
  io = new SocketIOServer(server, {
    cors: createCorsOptions(),  // Same CORS as the REST API
  });

  io.on("connection", (socket) => {
    // Client joins a project-specific room
    socket.on("join_project", (projectId: string) => {
      socket.join(projectId);  // Now this socket receives events for this project
    });
  });
};
```

**The room concept:**

Socket.IO "rooms" are server-side groups. When a dashboard user navigates to a project page, the client emits:
```ts
socket.emit("join_project", "507f1f77bcf86cd799439011");  // MongoDB ObjectId
```

Now the socket is in the room `"507f1f77bcf86cd799439011"`. When AI analysis completes for any error in that project, the server broadcasts:
```ts
io.to(projectId).emit("analysis_updated", {
  errorGroupId: "...",
  aiData: { type, reasoning, cause, fix, severity }
});
```

Only clients in that room receive the event. If a user is viewing a different project, they don't get the notification.

**The complete real-time flow:**

```
1. User opens project page → dashboard connects to Socket.IO
2. Dashboard emits "join_project"(projectId) → joins the room
3. SDK sends an error → API queues it → Worker processes it
4. Worker calls analyzeError() → AI returns result
5. Worker saves result to MongoDB
6. Worker calls emitAnalysisUpdate(projectId, result)
7. Socket.IO broadcasts "analysis_updated" to the room
8. Dashboard receives event → updates the error group card in real-time
9. User sees the AI analysis appear without refreshing the page
```

**Why Socket.IO over alternatives:**

- **WebSocket + fallback** — Socket.IO uses WebSocket by default but automatically falls back to HTTP long-polling if WebSocket is blocked (corporate firewalls, proxies).
- **Room management** — built-in room concept makes project-scoped broadcasting trivial.
- **Reconnection** — automatic reconnection with exponential backoff.
- **Binary support** — not used here, but available if needed.

**Current limitation:** Socket.IO doesn't use a Redis adapter, so if the API runs on multiple instances, real-time events are per-process only. Adding `@socket.io/redis-adapter` would fix this.

---

## 59. GitHub OAuth — How does the entire authentication system work?

### What it is

StackPilot uses **GitHub OAuth 2.0** as its only authentication method. Users sign in with their GitHub account — no passwords are stored or managed by StackPilot.

### How it works end-to-end

**The complete flow across 4 systems (Browser → API → GitHub → API → Browser):**

```
┌────────────┐   1. Click "Sign in"    ┌─────────────┐
│  Dashboard │ ──────────────────────→ │  API Server  │
│  (Browser) │                         │  /auth/github│
└────────────┘                         └──────┬──────┘
                                              │ 2. Set cookies, redirect to GitHub
                                        ┌─────▼─────┐
                                        │  GitHub    │
                                        │  OAuth     │
                                        └─────┬─────┘
                                              │ 3. User authorizes, GitHub redirects back
┌────────────┐   6. Redirect with JWT  ┌──────▼──────┐
│  Dashboard │ ←────────────────────── │  API Server  │
│  /auth/    │                         │  /auth/      │
│  callback  │                         │  github/     │
│            │                         │  callback    │
└────────────┘                         └─────────────┘
                                       4. Exchange code for token
                                       5. Fetch GitHub profile + email
                                          Find/create user in MongoDB
                                          Encrypt GitHub access token (AES-256-GCM)
                                          Generate JWT (7-day expiry)
```

**Step-by-step with code:**

**Step 1: Initiate — `GET /api/v1/auth/github`**
```ts
// Generate CSRF state token
const state = crypto.randomBytes(24).toString("hex");

// Store state in HTTP-only cookie (CSRF protection)
res.cookie("github_oauth_state", state, { httpOnly: true, sameSite: "lax", secure: true });

// Store redirect origin (where to send user after auth)
res.cookie("github_redirect_origin", redirectOrigin, { httpOnly: true, sameSite: "lax" });

// Redirect to GitHub
res.redirect(`https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&scope=user:email&state=${state}`);
```

**Step 2-3: User authorizes on GitHub, GitHub redirects back with `code` and `state`.**

**Step 4: Exchange code — `GET /api/v1/auth/github/callback`**
```ts
// Verify CSRF state
if (state !== savedState) return res.status(400).json({ error: "Invalid OAuth state" });

// Exchange code for access token
const tokenRes = await axios.post("https://github.com/login/oauth/access_token", {
  client_id: CLIENT_ID,
  client_secret: CLIENT_SECRET,
  code: code
}, { headers: { Accept: "application/json" } });
```

**Step 5: Fetch profile and create user**
```ts
// Get GitHub profile
const { data: githubUser } = await axios.get("https://api.github.com/user", {
  headers: { Authorization: `Bearer ${accessToken}` }
});

// Handle private emails
let email = githubUser.email;
if (!email) {
  const { data: emails } = await axios.get("https://api.github.com/user/emails", ...);
  email = emails.find(e => e.primary && e.verified)?.email;
}

// Find or create user
let dbUser = await UserModel.findOne({ email });
if (!dbUser) {
  dbUser = await UserModel.create({ email, name: githubUser.name, avatar: githubUser.avatar_url });
}

// Link OAuth provider (stores encrypted access token)
await AuthProvider.create({
  userId: dbUser._id,
  provider: "github",
  providerId: githubUser.id.toString(),
  accessToken: encryptToken(accessToken)  // AES-256-GCM encryption
});
```

**Step 6: Generate JWT and redirect**
```ts
const token = jwt.sign({ userId: dbUser._id }, JWT_SECRET, { expiresIn: "7d" });
const redirectUrl = new URL("/auth/callback", frontendUrl);
redirectUrl.searchParams.set("token", token);
res.redirect(redirectUrl.toString());
```

**Step 7: Frontend stores the token**

The `/auth/callback` page reads the token from the URL and saves it:
```ts
const token = new URLSearchParams(window.location.search).get("token");
if (token) setToken(token);  // localStorage + event dispatch
window.location.href = "/dashboard";
```

**Security measures:**

| Measure | What it prevents |
|---------|------------------|
| `state` parameter (CSRF token) | Cross-site request forgery — prevents attackers from tricking users into authorizing a malicious app |
| HTTP-only cookies for state | JavaScript can't read the CSRF token, preventing XSS attacks from stealing it |
| `sameSite: "lax"` cookies | Prevents the cookie from being sent in cross-origin subrequests |
| AES-256-GCM token encryption | Protects GitHub access tokens at rest in the database |
| JWT expiry (7 days) | Limits the window of exposure if a token is stolen |
| Origin validation | Only redirects to allowed frontend origins, preventing open redirect attacks |

---

## 60. Turborepo + pnpm Monorepo — How does the build system tie everything together?

### What it is

StackPilot is a **monorepo** — multiple packages (API, web, SDK, shared configs) live in a single Git repository. **Turborepo** orchestrates tasks (build, dev, lint) across packages, and **pnpm** manages dependencies.

### How the monorepo is structured

**`pnpm-workspace.yaml`** defines what's in the monorepo:
```yaml
packages:
  - "apps/*"       # apps/api, apps/web
  - "packages/*"   # packages/ui, packages/eslint-config, packages/typescript-config
  - "sdk"          # sdk/
```

This tells pnpm: "these directories are separate packages. They can depend on each other, and they share a single `node_modules` tree via symlinks."

**Package dependency graph:**
```
apps/web ──depends on──→ packages/ui
apps/web ──depends on──→ packages/eslint-config
apps/web ──depends on──→ packages/typescript-config
apps/api ──depends on──→ packages/typescript-config
sdk     (independent — no internal dependencies)
```

### How Turborepo works

**`turbo.json`** defines the task pipeline:
```json
{
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "inputs": ["$TURBO_DEFAULT$", ".env*"],
      "outputs": [".next/**", "dist/**", "!.next/cache/**"]
    },
    "lint": { "dependsOn": ["^lint"] },
    "check-types": { "dependsOn": ["^check-types"] },
    "dev": { "cache": false, "persistent": true }
  }
}
```

**What `"dependsOn": ["^build"]` means:**

The `^` prefix means "build my dependencies first". So when you run `turbo run build`:
1. Turborepo analyzes the dependency graph.
2. Builds `packages/typescript-config` first (no dependencies).
3. Builds `packages/ui` next (depends on typescript-config).
4. Builds `apps/api` and `apps/web` in parallel (both depend on packages).
5. Builds `sdk` (independent, can run in parallel with everything).

**Caching:**

Turborepo hashes the inputs (source files + env files) and outputs (`.next/**`, `dist/**`). If you run `turbo run build` twice without changing anything, the second run finishes instantly — outputs are served from cache.

**The `dev` task:**
```json
"dev": { "cache": false, "persistent": true }
```
- `cache: false` — dev servers should never be cached.
- `persistent: true` — dev servers run forever (they don't "complete").

When you run `pnpm dev`, Turborepo starts all dev servers in parallel:
- `apps/api` → `tsc -b && node dist/index.js` (Express server on port 5000)
- `apps/web` → `next dev` (Next.js dev server on port 3000)

### How pnpm manages dependencies

**Content-addressable store:**

Unlike npm (which copies packages into each `node_modules`), pnpm uses a global store and hard links:
```
~/.pnpm-store/
  react@19.2.4/
  express@5.2.1/
  mongoose@9.3.2/
  ...

apps/web/node_modules/react → hard link to ~/.pnpm-store/react@19.2.4
apps/api/node_modules/express → hard link to ~/.pnpm-store/express@5.2.1
```

This means if both `apps/web` and `packages/ui` depend on React 19, the package is stored once on disk.

**Strict dependency resolution:**

pnpm creates a nested `node_modules` structure via symlinks that prevents "phantom dependencies" — you can only import packages that are explicitly declared in your `package.json`. This catches bugs where code accidentally imports a transitive dependency.

**Root-level scripts:**

```json
{
  "scripts": {
    "build": "turbo run build",
    "dev": "turbo run dev",
    "lint": "turbo run lint",
    "format": "prettier --write \"**/*.{ts,tsx,md}\"",
    "check-types": "turbo run check-types"
  }
}
```

All task commands delegate to Turborepo, which handles dependency ordering, parallelism, and caching automatically.

**Useful filter commands:**
```sh
pnpm --filter api dev           # Run only the API
pnpm --filter web dev           # Run only the dashboard
pnpm --filter stackpilot-sdk-satej build  # Build only the SDK
pnpm dev                         # Run everything via Turborepo
```

---

*This Q&A document was generated from the StackPilot source code at commit `8fc5d8a9`. Run `graphify update .` after code changes to keep the knowledge graph current.*
