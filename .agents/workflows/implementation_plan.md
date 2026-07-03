# Implementation Plan - SDK and Error Trend Improvements

This plan outlines the fixes and enhancements for StackPilot's SDK and dashboard charts (Error Trend Chart, Severity Donut, and Route Bar Chart).

## User Review Required

> [!IMPORTANT]
> - **New Backend Endpoints**: We will introduce two new Express endpoints under `/api/v1/error`:
>   - `GET /api/v1/error/trend?projectId=...` - aggregates log occurrences daily for the last 14 days.
>   - `GET /api/v1/error/top-routes?projectId=...` - aggregates log occurrences by route to prevent route overcounting.
> - **SDK Behavior**: The SDK will now print warning logs in the browser console when `debug: true` and the ingestion endpoint responds with a non-2xx HTTP status code.

## Proposed Changes

---

### Backend (Express API)

#### [MODIFY] [logs.model.ts](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/features/logs/logs.model.ts)
- Add a compound index on `{ projectId: 1, timestamp: -1 }` to optimize the daily trend and route aggregation queries.
- Add an index on `projectId` to the `projectId` schema definition.

#### [MODIFY] [error.service.ts](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/features/error-group/error.service.ts)
- Add `getErrorTrend` function to aggregate logs by day for the last 14 days.
- Add `getTopRoutes` function to aggregate logs by route and return the top 6 routes with counts.

#### [MODIFY] [error.controller.ts](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/features/error-group/error.controller.ts)
- Add `getErrorTrendHandler` and `getTopRoutesHandler` route handlers.

#### [MODIFY] [error.routes.ts](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/api/src/features/error-group/error.routes.ts)
- Register `GET /trend` and `GET /top-routes` endpoints. Mount them before the `/:errorId` route to avoid route parameter collision.

---

### Frontend (Next.js Dashboard)

#### [MODIFY] [api.ts](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/web/lib/api.ts)
- Expose typed `fetchErrorTrend(projectId)` and `fetchTopRoutes(projectId)` client functions.

#### [MODIFY] [page.tsx](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/web/app/dashboard/page.tsx)
- Fetch error trend and top routes data using SWR.
- Update `AnalyticsPanel` invocation to pass trend data and routes data.

#### [MODIFY] [analytics-panel.tsx](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/web/app/components/analytics-panel.tsx)
- Accept `trend` and `routes` props.
- Forward `trend` to `ErrorTrendChart`.
- Forward `routes` to `RouteBarChart`.

#### [MODIFY] [error-trend-chart.tsx](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/web/app/components/charts/error-trend-chart.tsx)
- Refactor the component to map the 14-day timeline directly from the new `trend` API prop instead of using the top 50 error groups' `lastSeenAt` field.

#### [MODIFY] [severity-donut.tsx](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/web/app/components/charts/severity-donut.tsx)
- Introduce an `unanalyzed` category to distinctively display errors where `aiAnalyzed !== "done"`, instead of incorrectly displaying them under "Medium" severity.

#### [MODIFY] [route-bar-chart.tsx](file:///c:/Users/satej/Desktop/projects/ai-copilot/apps/web/app/components/charts/route-bar-chart.tsx)
- Accept the aggregated `routes` data and display them directly, preventing double-counting issues caused by multiplying error group counts across all affected routes.

---

### SDK

#### [MODIFY] [index.ts](file:///c:/Users/satej/Desktop/projects/ai-copilot/sdk/index.ts)
- In `sendLog`, check if `response.ok` is false and trigger `warn(...)` with the status code and text.

#### [MODIFY] [package.json](file:///c:/Users/satej/Desktop/projects/ai-copilot/sdk/package.json)
- Change `"sideEffects": false` to `"sideEffects": ["./dist/auto.js"]` to prevent bundlers from tree-shaking the auto-initialization script.

---

## Verification Plan

### Automated Tests
- Build packages and SDK: `pnpm build`
- Run linting: `pnpm lint`

### Manual Verification
- Deploy and start local dev server: `pnpm dev`
- Log in and verify that the dashboard loads.
- Inject sample errors through client script or local integration and verify that:
  - The Error Trend Chart increments correct daily values instead of spike counts on `lastSeenAt`.
  - Severity Donut shows unanalyzed errors as a gray "Unanalyzed" segment.
  - Route Bar Chart correctly lists endpoints with exact counts.
  - SDK triggers console warnings if a bad project key is configured or the ingestion fails.
