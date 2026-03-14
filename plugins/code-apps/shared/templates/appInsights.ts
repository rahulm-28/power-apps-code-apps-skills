// shared/templates/appInsights.ts
// Copy to: src/telemetry/appInsights.ts
//
// SETUP:
// 1. npm install @microsoft/applicationinsights-web
// 2. Replace placeholder GUIDs + connection strings with real values
// 3. Call initAppInsights(ctx) once in app bootstrap before rendering
// 4. Pass createPlatformLogger() to setConfig({ logger: ... })

import { ApplicationInsights } from "@microsoft/applicationinsights-web";
import type { IContext } from "@microsoft/power-apps/app";
import type { IMetric } from "@microsoft/power-apps/telemetry";

// ---------------------------------------------------------------------------
// Per-environment connection strings
// Environment variables are not supported in Code Apps.
// Get your environment IDs from: pac env list
// Get connection strings from: Azure Portal → App Insights → Overview
// ---------------------------------------------------------------------------
const ENV_CONNECTION_STRINGS: Record<string, string> = {
  "REPLACE_WITH_DEV_ENVIRONMENT_ID":
    "InstrumentationKey=REPLACE;IngestionEndpoint=https://eastus.in.applicationinsights.azure.com/",
  "REPLACE_WITH_TEST_ENVIRONMENT_ID":
    "InstrumentationKey=REPLACE;IngestionEndpoint=https://eastus.in.applicationinsights.azure.com/",
  "REPLACE_WITH_PROD_ENVIRONMENT_ID":
    "InstrumentationKey=REPLACE;IngestionEndpoint=https://eastus.in.applicationinsights.azure.com/",
};

// Fallback — used when the current environment ID is not in the map above
const FALLBACK_ENV_KEY = "REPLACE_WITH_DEV_ENVIRONMENT_ID";

// ---------------------------------------------------------------------------
// Module-level instance
// ---------------------------------------------------------------------------
let instance: ApplicationInsights | null = null;

// ---------------------------------------------------------------------------
// Init — call once in bootstrap, before rendering
// ---------------------------------------------------------------------------
export function initAppInsights(ctx: IContext): ApplicationInsights {
  const connectionString =
    ENV_CONNECTION_STRINGS[ctx.app.environmentId] ??
    ENV_CONNECTION_STRINGS[FALLBACK_ENV_KEY] ??
    "";

  const ai = new ApplicationInsights({
    config: {
      connectionString,
      enableAutoRouteTracking: true,
      enableCorsCorrelation: true,
      enableRequestHeaderTracking: true,
      enableResponseHeaderTracking: true,
      disableFetchTracking: false,
    },
  });

  ai.loadAppInsights();
  ai.trackPageView(); // initial page load

  // Attach authenticated user identity
  // NOTE: objectId (AAD GUID) is used as user ID — not email/UPN.
  // Review your organization's data residency and GDPR/privacy policy before
  // storing user identifiers in Application Insights.
  ai.setAuthenticatedUserContext(ctx.user.objectId, ctx.user.tenantId, true);

  // Tag all telemetry with app metadata
  ai.addTelemetryInitializer((envelope) => {
    envelope.tags = envelope.tags ?? {};
    envelope.tags["ai.session.id"] = ctx.host.sessionId;
    envelope.tags["ai.user.id"] = ctx.user.objectId;
    if (envelope.data) {
      const d = envelope.data as Record<string, unknown>;
      d["appId"] = ctx.app.appId;
      d["environmentId"] = ctx.app.environmentId;
    }
  });

  instance = ai;
  return ai;
}

// ---------------------------------------------------------------------------
// SDK platform logger — pass to setConfig({ logger: createPlatformLogger() })
// Forwards sessionLoadSummary and networkLoadSummary to App Insights
// ---------------------------------------------------------------------------
export function createPlatformLogger(ai?: ApplicationInsights) {
  const target = ai ?? instance;
  return {
    logMetric: (value: IMetric) => {
      target?.trackEvent(
        { name: value.type },
        value.data as Record<string, unknown>
      );
    },
  };
}

// ---------------------------------------------------------------------------
// Convenience helpers — import anywhere in the app
// ---------------------------------------------------------------------------
export function getAI(): ApplicationInsights | null {
  return instance;
}

export function trackEvent(
  name: string,
  properties?: Record<string, unknown>
): void {
  instance?.trackEvent({ name }, properties);
}

export function trackException(
  error: Error,
  properties?: Record<string, unknown>
): void {
  instance?.trackException({ exception: error }, properties);
}

export function trackPageView(name: string): void {
  instance?.trackPageView({ name });
}

export function trackMetric(name: string, average: number): void {
  instance?.trackMetric({ name, average });
}
