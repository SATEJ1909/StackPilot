# Graph Report - ai-copilot  (2026-07-01)

## Corpus Check
- 74 files · ~34,044 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 623 nodes · 959 edges · 66 communities (43 shown, 23 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c0a24568`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 50|Community 50]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_Community 53|Community 53]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 55|Community 55]]
- [[_COMMUNITY_Community 56|Community 56]]
- [[_COMMUNITY_Community 57|Community 57]]
- [[_COMMUNITY_Community 58|Community 58]]
- [[_COMMUNITY_Community 59|Community 59]]
- [[_COMMUNITY_Community 60|Community 60]]
- [[_COMMUNITY_Community 61|Community 61]]
- [[_COMMUNITY_Community 62|Community 62]]

## God Nodes (most connected - your core abstractions)
1. `StackPilot — 60 Questions & Answers` - 52 edges
2. `analyzeError()` - 16 edges
3. `StackPilot SDK` - 14 edges
4. `request()` - 13 edges
5. `useAuthToken()` - 12 edges
6. `How it works internally` - 12 edges
7. `Deep Dive: Component Explanations` - 11 edges
8. `ErrorGroup` - 10 edges
9. `StackPilot Setup Guide` - 10 edges
10. `ProjectRouter` - 9 edges

## Surprising Connections (you probably didn't know these)
- `analyzeErrorHandler()` --calls--> `analyzeError()`  [EXTRACTED]
  apps/api/src/features/error-group/error.controller.ts → apps/api/src/features/error-group/ai.service.ts
- `runBackgroundAnalysis()` --calls--> `analyzeError()`  [EXTRACTED]
  apps/api/src/features/logs/logs.service.ts → apps/api/src/features/error-group/ai.service.ts
- `getErrorGroups()` --calls--> `toObjectId()`  [EXTRACTED]
  apps/api/src/features/error-group/error.service.ts → apps/api/src/features/project/project.service.ts
- `main()` --calls--> `validateAiConfig()`  [EXTRACTED]
  apps/api/src/index.ts → apps/api/src/lib/aiConfig.ts
- `main()` --calls--> `initializeRateLimiters()`  [EXTRACTED]
  apps/api/src/index.ts → apps/api/src/middleware/rateLimiter.ts

## Communities (66 total, 23 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (58): AuthCallbackContent(), AuthCallbackPage(), CallbackShell(), CallbackState, getCopy(), Spinner(), WarningIcon(), AnalyticsPanel() (+50 more)

### Community 1 - "Community 1"
Cohesion: 0.07
Nodes (34): AnalysisResult, analyzeError(), buildFallback(), buildRequestBody(), getCacheKey(), isValidResponse(), MODELS, normalizeAnalysis() (+26 more)

### Community 2 - "Community 2"
Cohesion: 0.1
Nodes (33): analyzeErrorHandler(), getErrorGroupHandler(), getErrorGroupsHandler(), getErrorTrendHandler(), getTopRoutesHandler(), errorGroupSchema, ErrorModel, ErrorRouter (+25 more)

### Community 3 - "Community 3"
Cohesion: 0.11
Nodes (25): getCookie(), getRequestedRedirectOrigin(), githubAuth(), githubCallback(), AuthRouter, validateAiConfig(), configuredOrigins(), createCorsOptions() (+17 more)

### Community 4 - "Community 4"
Cohesion: 0.08
Nodes (33): AI Copilot, `apps/api`, `apps/web`, code:txt (API: https://stackpilot-oiys.onrender.com), code:env (MONGO_URI=...), code:env (MONGO_URI=...), code:text (apps/), code:sh (npm install stackpilot-sdk-satej) (+25 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (33): Build And Publish SDK, code:txt (API base URL: https://stackpilot-oiys.onrender.com), code:sh (pnpm install), code:env (PORT=5000), code:env (NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1), code:sh (pnpm dev), code:sh (pnpm --filter api dev), code:env (NEXT_PUBLIC_API_URL=https://stackpilot-oiys.onrender.com) (+25 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (21): AiStatusChart(), CustomTooltipProps, Props, STATUS_CONFIG, TooltipPayload, CustomTooltipProps, ErrorTrendChart(), Props (+13 more)

### Community 7 - "Community 7"
Cohesion: 0.1
Nodes (28): Auto-Init (framework-friendly), Cleanup, code:txt (Package: stackpilot-sdk-satej), code:tsx ("use client";), code:ts (import { captureError, logError } from "stackpilot-sdk-satej), code:ts (import { initLogger } from "stackpilot-sdk-satej";), code:ts (const cleanup = init("YOUR_PROJECT_KEY");), code:ts (import { resetLogger } from "stackpilot-sdk-satej";) (+20 more)

### Community 8 - "Community 8"
Cohesion: 0.08
Nodes (24): 10. What role does Redis play in the system?, 11. What framework powers the dashboard?, 13. How does the frontend communicate with the API?, 14. What charting / visualization libraries are used?, 15. How are real-time updates pushed to the dashboard?, 16. What framework and version is the API built on?, 17. How are the API routes organized?, 18. What does the server entry point (`index.ts`) do on startup? (+16 more)

### Community 9 - "Community 9"
Cohesion: 0.14
Nodes (20): getKeyFromMeta(), key, resolve(), Window, ErrorPayload, getRoute(), init(), initLogger() (+12 more)

### Community 10 - "Community 10"
Cohesion: 0.29
Nodes (15): createProject(), createProjectHandler(), deleteProjectByIdHandler(), getProjectByIdHandler(), getProjectsHandler(), isValidProjectName(), isValidUrl(), normalizePositiveInt() (+7 more)

### Community 11 - "Community 11"
Cohesion: 0.14
Nodes (14): 54. The AI Service — How does the AI analysis pipeline actually work end-to-end?, code:block51 (1. Error arrives → 2. Check API keys → 3. Check Redis cache ), code:ts (export const analyzeError = async (data: { message, stack?, ), code:ts (const cacheKey = `ai-cache:${SHA256(route + message + stack)), code:json ({), code:block55 (Route: /dashboard/settings), code:block56 (┌─── Gemini (if GEMINI_API_KEY set) ───────────────────────┐), code:ts (const endpoint = `https://generativelanguage.googleapis.com/) (+6 more)

### Community 12 - "Community 12"
Cohesion: 0.17
Nodes (12): 28. What are all the ways to install and initialize the SDK?, code:ts (import { init } from "stackpilot-sdk-satej";), code:ts (import { initLogger } from "stackpilot-sdk-satej";), code:html (<script src="https://unpkg.com/stackpilot-sdk-satej" data-pr), code:html (<meta name="stackpilot-key" content="YOUR_PROJECT_KEY" />), code:ts (import "stackpilot-sdk-satej/auto";), code:ts (window.__STACKPILOT_PROJECT_KEY__ = "YOUR_PROJECT_KEY";), Method 1 — Quick Init (recommended) (+4 more)

### Community 13 - "Community 13"
Cohesion: 0.17
Nodes (12): 60. Turborepo + pnpm Monorepo — How does the build system tie everything together?, code:yaml (packages:), code:block83 (apps/web ──depends on──→ packages/ui), code:json ({), code:json ("dev": { "cache": false, "persistent": true }), code:block86 (~/.pnpm-store/), code:json ({), code:sh (pnpm --filter api dev           # Run only the API) (+4 more)

### Community 14 - "Community 14"
Cohesion: 0.18
Nodes (11): 21. What are the core Mongoose schemas?, AuthProvider Schema (`auth.model.ts`), code:ts ({ userId: ObjectId → User, provider: "github", providerId: S), code:ts ({ name: String, userId: ObjectId → User (indexed), repoUrl: ), code:ts ({), code:ts ({ projectId: ObjectId → Project, errorGroupId: ObjectId → Er), code:ts ({ email: String (unique, sparse), name: String, avatar: Stri), ErrorGroup Schema (`error.model.ts`) (+3 more)

### Community 15 - "Community 15"
Cohesion: 0.27
Nodes (6): AuthProvider, authProviderSchema, UserModel, userSchema, encryptToken(), handleGithubCallback()

### Community 16 - "Community 16"
Cohesion: 0.22
Nodes (9): 52. The Express API — How does the backend process everything?, code:block43 (Load .env → Create Express app → Init Socket.IO → Configure ), code:block44 (features/), code:block45 (HTTP Request), code:ts (app.use((req, res, next) => {), code:json ({ "success": true, "data": { ... } }), How it works internally, What it is (+1 more)

### Community 17 - "Community 17"
Cohesion: 0.22
Nodes (9): 51. The Browser SDK — How does it actually capture and ship errors?, code:block39 (init(projectKey) → installs hooks → error happens → logError), code:ts (// The actual hooks installed by initLogger:), code:ts (await fetch(endpoint, {), code:ts (try {), How it works internally, The `auto.ts` module, What it is (+1 more)

### Community 18 - "Community 18"
Cohesion: 0.29
Nodes (7): code:block76 (┌────────────┐   1. Click "Sign in"    ┌─────────────┐), code:ts (// Generate CSRF state token), code:ts (// Verify CSRF state), code:ts (// Get GitHub profile), code:ts (const token = jwt.sign({ userId: dbUser._id }, JWT_SECRET, {), code:ts (const token = new URLSearchParams(window.location.search).ge), How it works end-to-end

### Community 19 - "Community 19"
Cohesion: 0.29
Nodes (7): 57. BullMQ — How does the background job system work?, code:ts (const logQueue = new Queue("log-ingestion", {), code:ts (// In processLogHandler:), code:ts (const logWorker = new Worker("log-ingestion", async (job) =>), code:block71 (1. SDK sends POST /api/v1/logs), How it works in StackPilot, What it is

### Community 20 - "Community 20"
Cohesion: 0.29
Nodes (7): 53. The Next.js Web Dashboard — How does the frontend work?, code:block48 (app/), code:ts (const request = async <T>(path: string, options: RequestInit), code:block50 (Connect to SOCKET_BASE_URL → emit "join_project"(projectId) ), How it works internally, What it is, Why Next.js 16

### Community 21 - "Community 21"
Cohesion: 0.29
Nodes (7): 58. Socket.IO — How does real-time communication work?, code:ts (import { Server as SocketIOServer } from "socket.io";), code:ts (socket.emit("join_project", "507f1f77bcf86cd799439011");  //), code:ts (io.to(projectId).emit("analysis_updated", {), code:block75 (1. User opens project page → dashboard connects to Socket.IO), How it works in StackPilot, What it is

### Community 22 - "Community 22"
Cohesion: 0.47
Nodes (3): config, nextJsConfig, config

### Community 23 - "Community 23"
Cohesion: 0.33
Nodes (6): 19. How is CORS configured and why is it split?, 1. Open CORS — SDK Log Ingest (`POST /api/v1/logs`), 2. Restricted CORS — Dashboard API (everything else), code:ts (createOpenCorsOptions() → {), code:ts (createCorsOptions() → {), code:ts (app.use((req, res, next) => {)

### Community 24 - "Community 24"
Cohesion: 0.33
Nodes (6): 56. Redis & ioredis — How does the caching and pub-sub layer work?, code:ts (const baseRedisOptions = {), code:ts (// Write: store AI result for 7 days), code:ts (export const redisGet = async (key: string) => {), How it works in StackPilot, What it is

### Community 25 - "Community 25"
Cohesion: 0.33
Nodes (5): 55. MongoDB & Mongoose — How does the data layer work?, code:ts (await mongoose.connect(process.env.MONGO_URI);  // Called on), code:block63 (users (1) ──→ (N) authproviders     (via userId)), How it works in StackPilot, What it is

### Community 26 - "Community 26"
Cohesion: 0.4
Nodes (4): code:bash (npm run dev), Deploy on Vercel, Getting Started, Learn More

### Community 28 - "Community 28"
Cohesion: 0.5
Nodes (4): 44. How is input validated on the log ingestion endpoint?, code:ts (if (!data.projectKey || typeof data.projectKey !== "string")), Level 1: Controller (`processLogHandler`), Level 2: Service (`processLog`)

### Community 29 - "Community 29"
Cohesion: 0.5
Nodes (4): 40. How is the AI response parsed and validated?, code:ts (const cleaned = raw.replace(/```json\s*|```\s*/g, "").trim()), Stage 1: `parseModelResponse(raw)`, Stage 2: `normalizeAnalysis(data)`

### Community 30 - "Community 30"
Cohesion: 0.5
Nodes (4): 43. What rate limiting strategies are in place?, Layer 1: Global API Rate Limiter, Layer 2: Log Ingestion Rate Limiter, Layer 3: AI Analysis Rate Limiter

### Community 31 - "Community 31"
Cohesion: 0.5
Nodes (3): 59. GitHub OAuth — How does the entire authentication system work?, Deep Dive: Component Explanations, What it is

### Community 33 - "Community 33"
Cohesion: 0.67
Nodes (3): 46. What environment variables are required?, API (`apps/api/.env`), Frontend (`apps/web/.env.local`)

### Community 35 - "Community 35"
Cohesion: 0.67
Nodes (3): 50. What are the system's current limitations and potential improvements?, Current Limitations, Potential Improvements

### Community 36 - "Community 36"
Cohesion: 0.67
Nodes (3): 31. What is the `auto` entry point?, code:ts (import "stackpilot-sdk-satej/auto";), code:json ("./auto": { "types": "./dist/auto.d.ts", "require": "./dist/)

### Community 37 - "Community 37"
Cohesion: 0.67
Nodes (3): 38. What AI providers and models are supported?, Fallback: OpenRouter, Primary: Google Gemini (Direct REST API)

### Community 38 - "Community 38"
Cohesion: 0.67
Nodes (3): 48. How does the ownership model prevent cross-user data access?, code:ts (// Example from project.service.ts), code:block36 (User → owns → Project → owns → ErrorGroup → owns → Log)

## Knowledge Gaps
- **246 isolated node(s):** `server`, `openCors`, `restrictedCors`, `Request`, `userSchema` (+241 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `StackPilot — 60 Questions & Answers` connect `Community 8` to `Community 12`, `Community 14`, `Community 23`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `Deep Dive: Component Explanations` connect `Community 31` to `Community 11`, `Community 13`, `Community 16`, `Community 17`, `Community 19`, `Community 20`, `Community 21`, `Community 24`, `Community 25`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Why does `isAuthenticated()` connect `Community 0` to `Community 2`, `Community 10`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **What connects `server`, `openCors`, `restrictedCors` to the rest of the system?**
  _246 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.06 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._