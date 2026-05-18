# Graph Report - ai-copilot  (2026-05-17)

## Corpus Check
- 62 files · ~14,397 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 318 nodes · 557 edges · 23 communities (17 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6fddacf6`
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
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]

## God Nodes (most connected - your core abstractions)
1. `useAuthToken()` - 12 edges
2. `request()` - 11 edges
3. `StackPilot Setup Guide` - 10 edges
4. `StackPilot SDK` - 10 edges
5. `analyzeError()` - 9 edges
6. `ProjectRouter` - 9 edges
7. `toObjectId()` - 8 edges
8. `createProject()` - 8 edges
9. `AI Copilot` - 8 edges
10. `AuthActions()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `analyzeErrorHandler()` --calls--> `analyzeError()`  [EXTRACTED]
  apps/api/src/features/error-group/error.controller.ts → apps/api/src/features/error-group/ai.service.ts
- `analyzeError()` --calls--> `redisGet()`  [EXTRACTED]
  apps/api/src/features/error-group/ai.service.ts → apps/api/src/lib/ioredis.ts
- `analyzeError()` --calls--> `redisSetEx()`  [EXTRACTED]
  apps/api/src/features/error-group/ai.service.ts → apps/api/src/lib/ioredis.ts
- `runBackgroundAnalysis()` --calls--> `analyzeError()`  [EXTRACTED]
  apps/api/src/features/logs/logs.service.ts → apps/api/src/features/error-group/ai.service.ts
- `getErrorGroupsHandler()` --calls--> `getErrorGroups()`  [EXTRACTED]
  apps/api/src/features/error-group/error.controller.ts → apps/api/src/features/error-group/error.service.ts

## Communities (23 total, 6 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.08
Nodes (47): AuthCallbackContent(), AuthCallbackPage(), CallbackShell(), CallbackState, getCopy(), Spinner(), WarningIcon(), AuthActions() (+39 more)

### Community 1 - "Community 1"
Cohesion: 0.07
Nodes (37): analyzeError(), isValidResponse(), MODELS, parseModelResponse(), baseRedisOptions(), bullQueueRedisConnection, bullWorkerRedisConnection, createRedisConnection() (+29 more)

### Community 2 - "Community 2"
Cohesion: 0.13
Nodes (28): analyzeErrorHandler(), getErrorGroupHandler(), getErrorGroupsHandler(), errorGroupSchema, ErrorModel, ErrorRouter, getErrorGroup(), getErrorGroups() (+20 more)

### Community 3 - "Community 3"
Cohesion: 0.07
Nodes (33): AI Copilot, `apps/api`, `apps/web`, code:txt (API: https://stackpilot-oiys.onrender.com), code:env (NEXT_PUBLIC_API_URL=https://stackpilot-oiys.onrender.com/api), code:env (MONGO_URI=...), code:text (apps/), code:sh (npm install stackpilot-sdk-satej) (+25 more)

### Community 4 - "Community 4"
Cohesion: 0.06
Nodes (30): Build And Publish SDK, code:txt (API base URL: https://stackpilot-oiys.onrender.com), code:sh (pnpm install), code:env (PORT=5000), code:env (NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1), code:sh (pnpm dev), code:sh (pnpm --filter api dev), code:env (NEXT_PUBLIC_API_URL=https://stackpilot-oiys.onrender.com/api) (+22 more)

### Community 5 - "Community 5"
Cohesion: 0.15
Nodes (17): initializeSocket(), ErrorPayload, getRoute(), initLogger(), isConfigured(), logError(), LoggerConfig, normalizeEndpoint() (+9 more)

### Community 6 - "Community 6"
Cohesion: 0.11
Nodes (20): Cleanup, code:txt (Package: stackpilot-sdk-satej), code:ts (import { resetLogger } from "stackpilot-sdk-satej";), code:ts (throw new Error("StackPilot test error");), code:sh (npm install stackpilot-sdk-satej), code:sh (pnpm add stackpilot-sdk-satej), code:ts (import { initLogger } from "stackpilot-sdk-satej";), code:ts (import { captureError, logError } from "stackpilot-sdk-satej) (+12 more)

### Community 7 - "Community 7"
Cohesion: 0.17
Nodes (10): getCookie(), githubAuth(), githubCallback(), AuthProvider, authProviderSchema, UserModel, userSchema, AuthRouter (+2 more)

### Community 8 - "Community 8"
Cohesion: 0.33
Nodes (4): config, nextJsConfig, config, config

### Community 9 - "Community 9"
Cohesion: 0.4
Nodes (4): code:bash (npm run dev), Deploy on Vercel, Getting Started, Learn More

## Knowledge Gaps
- **84 isolated node(s):** `server`, `Request`, `userSchema`, `authProviderSchema`, `AuthRouter` (+79 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `isAuthenticated()` connect `Community 2` to `Community 0`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Why does `createProject()` connect `Community 2` to `Community 0`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Why does `ProjectRouter` connect `Community 2` to `Community 5`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **What connects `server`, `Request`, `userSchema` to the rest of the system?**
  _84 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.13 - nodes in this community are weakly interconnected._