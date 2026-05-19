# Graph Report - ai-copilot  (2026-05-19)

## Corpus Check
- 63 files · ~15,235 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 337 nodes · 609 edges · 26 communities (20 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b38c43c5`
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
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]

## God Nodes (most connected - your core abstractions)
1. `analyzeError()` - 13 edges
2. `useAuthToken()` - 12 edges
3. `request()` - 11 edges
4. `StackPilot Setup Guide` - 10 edges
5. `StackPilot SDK` - 10 edges
6. `ProjectRouter` - 9 edges
7. `toObjectId()` - 8 edges
8. `createProject()` - 8 edges
9. `AI Copilot` - 8 edges
10. `getPrimaryFrontendOrigin()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `analyzeErrorHandler()` --calls--> `analyzeError()`  [EXTRACTED]
  apps/api/src/features/error-group/error.controller.ts → apps/api/src/features/error-group/ai.service.ts
- `runBackgroundAnalysis()` --calls--> `analyzeError()`  [EXTRACTED]
  apps/api/src/features/logs/logs.service.ts → apps/api/src/features/error-group/ai.service.ts
- `getErrorGroups()` --calls--> `toObjectId()`  [EXTRACTED]
  apps/api/src/features/error-group/error.service.ts → apps/api/src/features/project/project.service.ts
- `processLogHandler()` --calls--> `processLog()`  [EXTRACTED]
  apps/api/src/features/logs/logs.controller.ts → apps/api/src/features/logs/logs.service.ts
- `validateEnvironment()` --calls--> `getPrimaryFrontendOrigin()`  [EXTRACTED]
  apps/api/src/index.ts → apps/api/src/lib/cors.ts

## Communities (26 total, 6 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.07
Nodes (52): AuthCallbackContent(), AuthCallbackPage(), CallbackShell(), CallbackState, getCopy(), Spinner(), WarningIcon(), AuthActions() (+44 more)

### Community 1 - "Community 1"
Cohesion: 0.07
Nodes (33): AI Copilot, `apps/api`, `apps/web`, code:txt (API: https://stackpilot-oiys.onrender.com), code:env (NEXT_PUBLIC_API_URL=https://stackpilot-oiys.onrender.com), code:env (MONGO_URI=...), code:text (apps/), code:sh (npm install stackpilot-sdk-satej) (+25 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (32): Build And Publish SDK, code:txt (API base URL: https://stackpilot-oiys.onrender.com), code:sh (pnpm install), code:env (PORT=5000), code:env (NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1), code:sh (pnpm dev), code:sh (pnpm --filter api dev), code:env (NEXT_PUBLIC_API_URL=https://stackpilot-oiys.onrender.com) (+24 more)

### Community 3 - "Community 3"
Cohesion: 0.12
Nodes (23): AnalysisResult, analyzeError(), buildFallback(), buildRequestBody(), isValidResponse(), MODELS, normalizeAnalysis(), parseModelResponse() (+15 more)

### Community 4 - "Community 4"
Cohesion: 0.17
Nodes (17): analyzeErrorHandler(), getErrorGroupHandler(), getErrorGroupsHandler(), errorGroupSchema, ErrorModel, ErrorRouter, getErrorGroup(), getErrorGroups() (+9 more)

### Community 5 - "Community 5"
Cohesion: 0.18
Nodes (15): getCookie(), getRequestedRedirectOrigin(), githubAuth(), githubCallback(), AuthRouter, configuredOrigins(), createCorsOptions(), getPrimaryFrontendOrigin() (+7 more)

### Community 6 - "Community 6"
Cohesion: 0.24
Nodes (17): createProject(), isAuthenticated(), isAuthenticated(), createProjectHandler(), deleteProjectByIdHandler(), getProjectByIdHandler(), getProjectsHandler(), isValidProjectName() (+9 more)

### Community 7 - "Community 7"
Cohesion: 0.11
Nodes (20): Cleanup, code:txt (Package: stackpilot-sdk-satej), code:ts (import { resetLogger } from "stackpilot-sdk-satej";), code:ts (throw new Error("StackPilot test error");), code:sh (npm install stackpilot-sdk-satej), code:sh (pnpm add stackpilot-sdk-satej), code:ts (import { initLogger } from "stackpilot-sdk-satej";), code:ts (import { captureError, logError } from "stackpilot-sdk-satej) (+12 more)

### Community 8 - "Community 8"
Cohesion: 0.17
Nodes (13): bullQueueRedisConnection, addLogJob(), logQueue, getLogsHandler(), processLogHandler(), logRateLimiter, LogsRouter, getLogsByErrorGroup() (+5 more)

### Community 9 - "Community 9"
Cohesion: 0.26
Nodes (12): ErrorPayload, getRoute(), initLogger(), isConfigured(), logError(), LoggerConfig, normalizeEndpoint(), sendLog() (+4 more)

### Community 10 - "Community 10"
Cohesion: 0.27
Nodes (6): AuthProvider, authProviderSchema, UserModel, userSchema, encryptToken(), handleGithubCallback()

### Community 11 - "Community 11"
Cohesion: 0.47
Nodes (3): config, nextJsConfig, config

### Community 12 - "Community 12"
Cohesion: 0.4
Nodes (4): code:bash (npm run dev), Deploy on Vercel, Getting Started, Learn More

## Knowledge Gaps
- **85 isolated node(s):** `server`, `Request`, `userSchema`, `authProviderSchema`, `AuthRouter` (+80 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `isAuthenticated()` connect `Community 6` to `Community 0`, `Community 4`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Why does `createProject()` connect `Community 6` to `Community 0`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Why does `ProjectRouter` connect `Community 6` to `Community 9`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **What connects `server`, `Request`, `userSchema` to the rest of the system?**
  _85 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.07 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.06 - nodes in this community are weakly interconnected._