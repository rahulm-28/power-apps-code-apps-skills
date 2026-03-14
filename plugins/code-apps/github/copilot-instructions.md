# GitHub Copilot CLI Instructions — Power Apps Code Apps Plugin

This file provides context for GitHub Copilot CLI when working with Power Apps Code Apps.

## Plugin purpose

This plugin helps you build, connect, and deploy **Power Apps Code Apps** — React/Vue/TypeScript SPAs hosted natively within Microsoft Power Platform.

## Core rules (always follow these)

1. **Never call `initialize()`** — removed in SDK v1.0. Services work immediately without it.
2. **Never use PCF APIs** — `context.webAPI`, `Xrm.WebApi`, `context.parameters` are PCF-only.
3. **Pin React to 18.2.0 exactly** — SDK does not support React 19.
4. **Dev script must run both `vite` and `pac code run`** — connector auth requires the proxy.
5. **vite.config.ts must include `powerApps()` plugin** — from `@microsoft/power-apps-vite/plugin`.
6. **Never embed Code Apps in MDAs** — standalone Power Apps only.
7. **Never edit `src/generated/`** — auto-generated, will be overwritten.
8. **Use `ExecuteCopilotAsyncV2` for Copilot Studio** — not `ExecuteCopilot`.

## Key patterns

### Get user context
```typescript
import { getContext } from "@microsoft/power-apps/app";
const ctx = await getContext();
// ctx.user.fullName | ctx.user.userPrincipalName | ctx.user.objectId
// ctx.app.environmentId | ctx.app.queryParams | ctx.host.sessionId
```

### Add a data source
```bash
pac code add-data-source -a dataverse -t contact
pac code add-data-source -a shared_office365users -c <connectionId>
```

### Build and deploy
```bash
npm run build && pac code push
```

## Available slash commands

- `/scaffold-code-app` — Create new project
- `/add-connector` — Add Power Platform connector
- `/setup-dataverse` — Connect Dataverse tables
- `/add-copilot-studio` — Wire Copilot Studio agent
- `/deploy-code-app` — Build and deploy
- `/check-env` — Validate environment
- `/add-app-insights` — Set up telemetry
- `/create-solution` — ALM and solutions

## What Code Apps cannot do

- No mobile app support
- Cannot embed in Model-Driven Apps
- No Power Platform Git integration
- No environment variables (store config in Dataverse)
- No external REST calls (connectors only)
- No React 19
- No many-to-many Dataverse relationships (officially)
