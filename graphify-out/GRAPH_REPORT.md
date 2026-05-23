# Graph Report - ai-copilot  (2026-05-23)

## Corpus Check
- 73 files · ~19,593 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 414 nodes · 735 edges · 26 communities (20 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8fc5d8a9`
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
1. `analyzeError()` - 16 edges
2. `StackPilot SDK` - 14 edges
3. `useAuthToken()` - 12 edges
4. `request()` - 11 edges
5. `ErrorGroup` - 10 edges
6. `StackPilot Setup Guide` - 10 edges
7. `ProjectRouter` - 9 edges
8. `toObjectId()` - 8 edges
9. `createProject()` - 8 edges
10. `AI Copilot` - 8 edges

## Surprising Connections (you probably didn't know these)
- `analyzeError()` --calls--> `callModel()`  [EXTRACTED]
  apps/api/src/features/error-group/ai.service.ts → apps/api/src/lib/geminiClient.ts
- `analyzeErrorHandler()` --calls--> `analyzeError()`  [EXTRACTED]
  apps/api/src/features/error-group/error.controller.ts → apps/api/src/features/error-group/ai.service.ts
- `analyzeErrorHandler()` --calls--> `emitAnalysisUpdate()`  [EXTRACTED]
  apps/api/src/features/error-group/error.controller.ts → apps/api/src/lib/socket.ts
- `request()` --calls--> `getToken()`  [EXTRACTED]
  apps/web/lib/api.ts → apps/web/lib/auth.ts
- `main()` --calls--> `validateAiConfig()`  [EXTRACTED]
  apps/api/src/index.ts → apps/api/src/lib/aiConfig.ts

## Communities (26 total, 6 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.07
Nodes (53): AuthCallbackContent(), AuthCallbackPage(), CallbackShell(), CallbackState, getCopy(), Spinner(), WarningIcon(), AnalyticsPanel() (+45 more)

### Community 1 - "Community 1"
Cohesion: 0.07
Nodes (40): AnalysisResult, analyzeError(), buildFallback(), buildRequestBody(), getCacheKey(), isValidResponse(), MODELS, normalizeAnalysis() (+32 more)

### Community 2 - "Community 2"
Cohesion: 0.13
Nodes (29): analyzeErrorHandler(), getErrorGroupHandler(), getErrorGroupsHandler(), errorGroupSchema, ErrorModel, ErrorRouter, getErrorGroup(), getErrorGroups() (+21 more)

### Community 3 - "Community 3"
Cohesion: 0.11
Nodes (24): getCookie(), getRequestedRedirectOrigin(), githubAuth(), githubCallback(), AuthRouter, validateAiConfig(), configuredOrigins(), createCorsOptions() (+16 more)

### Community 4 - "Community 4"
Cohesion: 0.08
Nodes (33): AI Copilot, `apps/api`, `apps/web`, code:txt (API: https://stackpilot-oiys.onrender.com), code:env (MONGO_URI=...), code:env (MONGO_URI=...), code:text (apps/), code:sh (npm install stackpilot-sdk-satej) (+25 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (33): Build And Publish SDK, code:txt (API base URL: https://stackpilot-oiys.onrender.com), code:sh (pnpm install), code:env (PORT=5000), code:env (NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1), code:sh (pnpm dev), code:sh (pnpm --filter api dev), code:env (NEXT_PUBLIC_API_URL=https://stackpilot-oiys.onrender.com) (+25 more)

### Community 6 - "Community 6"
Cohesion: 0.08
Nodes (22): AiStatusChart(), CustomTooltipProps, Props, STATUS_CONFIG, TooltipPayload, CustomTooltipProps, ErrorTrendChart(), Props (+14 more)

### Community 7 - "Community 7"
Cohesion: 0.1
Nodes (28): Auto-Init (framework-friendly), Cleanup, code:txt (Package: stackpilot-sdk-satej), code:tsx ("use client";), code:ts (import { captureError, logError } from "stackpilot-sdk-satej), code:ts (import { initLogger } from "stackpilot-sdk-satej";), code:ts (const cleanup = init("YOUR_PROJECT_KEY");), code:ts (import { resetLogger } from "stackpilot-sdk-satej";) (+20 more)

### Community 8 - "Community 8"
Cohesion: 0.13
Nodes (21): getKeyFromMeta(), key, resolve(), Window, ErrorPayload, getRoute(), init(), initLogger() (+13 more)

### Community 9 - "Community 9"
Cohesion: 0.16
Nodes (11): callGemini(), callModel(), CallModelOptions, callOpenRouterModel(), GEMINI_MODELS, ModelResult, OPENROUTER_MODELS, calledUrl (+3 more)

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
- **112 isolated node(s):** `server`, `openCors`, `restrictedCors`, `Request`, `userSchema` (+107 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `isAuthenticated()` connect `Community 2` to `Community 0`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **Why does `createProject()` connect `Community 2` to `Community 0`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Why does `ProjectRouter` connect `Community 2` to `Community 8`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **What connects `server`, `openCors`, `restrictedCors` to the rest of the system?**
  _112 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.07 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.13 - nodes in this community are weakly interconnected._