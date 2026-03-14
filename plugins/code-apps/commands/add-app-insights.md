# Command: /add-app-insights

Set up Azure Application Insights telemetry wired to the Power Apps SDK logger.

---

## Step 1 — Gather from user

1. **Connection strings** — one per environment (Dev, Test, Prod)
   - Found in: Azure Portal → Application Insights resource → Overview → Connection String
2. **Environment IDs** — matching each connection string
   - Found via: `pac env list` or PPAC
3. **Tracking scope** — page views only, full telemetry, or just exceptions?

---

## Step 2 — Install the SDK

```bash
npm install @microsoft/applicationinsights-web
```

---

## Step 3 — Copy and configure the telemetry module

Copy `shared/templates/appInsights.ts` to `src/telemetry/appInsights.ts`.

In the copied file, replace the placeholder values in `ENV_CONNECTION_STRINGS`:
- Replace `REPLACE_WITH_DEV_ENVIRONMENT_ID` with the actual Dev environment GUID
- Replace `REPLACE_WITH_TEST_ENVIRONMENT_ID` with the actual Test environment GUID
- Replace `REPLACE_WITH_PROD_ENVIRONMENT_ID` with the actual Prod environment GUID
- Replace `InstrumentationKey=REPLACE` with each environment's actual key

If the user only has one environment for now, leave the others as placeholders and note them.

---

## Step 4 — Copy the error boundary component

Copy `shared/templates/TrackedErrorBoundary.tsx` to `src/components/TrackedErrorBoundary.tsx`.

No changes needed.

---

## Step 5 — Wire into app bootstrap

Update `src/App.tsx` (or `src/main.tsx` if rendering happens there) to call `initAppInsights` and `setConfig` before the component tree renders:

```typescript
import { getContext, setConfig } from "@microsoft/power-apps/app";
import { initAppInsights, createPlatformLogger } from "./telemetry/appInsights";

// In your bootstrap function, before ReactDOM.createRoot:
const ctx = await getContext();
const ai = initAppInsights(ctx);
setConfig({ logger: createPlatformLogger(ai) });
```

Both calls must happen before `ReactDOM.createRoot(...).render(...)`.

---

## Step 6 — Add the page tracking hook

Create `src/hooks/usePageTracking.ts`:

```typescript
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

## Step 7 — Wrap the app in the error boundary

Update `src/App.tsx` to wrap the root component:

```tsx
import { TrackedErrorBoundary } from "./components/TrackedErrorBoundary";

// In JSX:
<TrackedErrorBoundary fallbackMessage="Something went wrong. Please refresh.">
  <FluentProvider theme={webLightTheme}>
    <HomePage context={context!} />
  </FluentProvider>
</TrackedErrorBoundary>
```

---

## Step 8 — Show usage examples for custom tracking

Show the user how to track events and exceptions in any component:

```typescript
import { trackEvent, trackException } from "../telemetry/appInsights";

// In an event handler:
trackEvent("RecordSaved", { table: "contact", recordId: id });

// In a catch block:
} catch (err) {
  trackException(err as Error, { component: "ContactForm", action: "save" });
  throw err;
}
```

---

## Step 9 — Report to user

- Files placed: `src/telemetry/appInsights.ts`, `src/components/TrackedErrorBoundary.tsx`, `src/hooks/usePageTracking.ts`
- Remind: replace all placeholder GUIDs and connection strings in `appInsights.ts`
- Tip: verify in Azure Portal → App Insights → Live Metrics after deploying and opening the app
- Note: `sessionLoadSummary` and `networkLoadSummary` events appear automatically once `setConfig` is wired
