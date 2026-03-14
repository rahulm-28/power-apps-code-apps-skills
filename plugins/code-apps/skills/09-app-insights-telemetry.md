# Skill: Azure Application Insights & Telemetry

## Why a custom setup is needed

Code Apps do not support native Azure Application Insights configuration via the platform. Use the npm package combined with the SDK's `setConfig` logger hook.

---

## Install

```bash
npm install @microsoft/applicationinsights-web
```

---

## Core pattern: init + SDK logger wire-up

Two things must happen early in app bootstrap (before component rendering):

1. **Initialize App Insights** with the right connection string for the current environment
2. **Call `setConfig`** to forward SDK platform metrics into App Insights

```typescript
import { setConfig, getContext } from "@microsoft/power-apps/app";
import { initAppInsights, createPlatformLogger } from "./telemetry/appInsights";

const ctx = await getContext();
const ai = initAppInsights(ctx);           // creates AI instance, sets user context
setConfig({ logger: createPlatformLogger(ai) }); // routes sessionLoadSummary etc.
```

Full implementation: `shared/templates/appInsights.ts`

---

## Per-environment connection strings

Environment variables are not supported. Select the connection string by `environmentId`:

```typescript
const ENV_MAP: Record<string, string> = {
  "dev-env-guid":  "InstrumentationKey=dev-key;IngestionEndpoint=...",
  "test-env-guid": "InstrumentationKey=test-key;IngestionEndpoint=...",
  "prod-env-guid": "InstrumentationKey=prod-key;IngestionEndpoint=..."
};

const connStr = ENV_MAP[ctx.app.environmentId] ?? ENV_MAP["dev-env-guid"];
```

Alternative: store connection strings in a Dataverse settings table and fetch at startup. This avoids hardcoding and works well when keys rotate.

---

## Platform metrics the SDK emits

The SDK calls `logMetric` automatically with:
- `sessionLoadSummary` — startup time breakdown
- `networkLoadSummary` — connector call latency per request

These appear in App Insights as custom events.

---

## Tracking helpers

```typescript
// After init, use these throughout the app:
import { trackEvent, trackException, trackPageView } from "./telemetry/appInsights";

trackPageView("ContactsListPage");
trackEvent("RecordCreated", { table: "contact", userId: ctx.user.objectId });
trackException(error, { component: "ContactForm" });
```

Full helper module: `shared/templates/appInsights.ts`

---

## Page tracking hook

```typescript
// src/hooks/usePageTracking.ts
import { useEffect, useRef } from "react";
import { trackPageView } from "../telemetry/appInsights";

export function usePageTracking(pageName: string) {
  const tracked = useRef(false);
  useEffect(() => {
    if (!tracked.current) {
      trackPageView(pageName);
      tracked.current = true;
    }
  }, [pageName]);
}
```

---

## Error boundary with tracking

See `shared/templates/TrackedErrorBoundary.tsx` for a React error boundary that automatically calls `trackException` and renders a user-friendly fallback.
