# Skill: Power Apps Code Apps — Overview & Architecture

## What are Code Apps?

Power Apps Code Apps let professional developers build **standalone Single-Page Applications (SPAs)** using React, Vue, or vanilla TypeScript/JavaScript, hosted and governed natively within the Power Platform.

Unlike Canvas Apps (low-code drag-and-drop) or PCF controls (embedded components inside existing apps), Code Apps are **full web apps** that run in the Power Platform environment with:

- Microsoft Entra ID authentication and authorization (automatic, no code needed)
- Access to 1,500+ Power Platform connectors callable directly from JavaScript
- Managed hosting in Power Platform (no Azure App Service, no static web apps needed)
- Managed environment policies: DLP enforcement, Conditional Access, sharing limits, app quarantine
- Health metrics in Power Platform Admin Center
- Azure B2B guest user support

Code Apps reached **General Availability in February 2026**.

---

## Code Apps vs other Power Platform app types

| Capability | Code Apps | Canvas Apps | PCF Controls | Power Pages |
|---|---|---|---|---|
| Build with React/Vue | ✅ Full SPA | ❌ | ✅ (component only) | ✅ SPA |
| Standalone app | ✅ | ✅ | ❌ (embedded only) | ✅ |
| Full UI control | ✅ | Partial | ✅ | ✅ |
| Power Platform connectors | ✅ | ✅ | Via context.webAPI | ✅ |
| Local IDE development | ✅ | ❌ | ✅ | ✅ |
| Mobile app support | ❌ | ✅ | ✅ | ❌ |
| Embed in MDA | ⚠️ Via iframe (requires CSP config) | Via Custom Pages | ✅ | ❌ |

---

## Three-component runtime architecture

When a Code App runs, three logical components are active:

1. **Your SPA** — React/Vue/TS app running in the browser
2. **Power Apps client library (`@microsoft/power-apps`)** — manages connector connections, authentication tokens, context retrieval, and generated service classes
3. **Power Platform web player** — hosts the app, enforces DLP/governance, provides the environment context

During **development**, an additional component runs:
- **`pac code run` middleware** (or the npm CLI equivalent) — a local proxy that handles authentication and intercepts connector calls before the app is deployed

---

## Prerequisites

### Developer tools
- Node.js (LTS version — currently 20.x)
- Visual Studio Code (or any IDE)
- Power Platform CLI: `npm install -g @microsoft/powerplatform-cli` OR install via `pac` MSI
- Git (recommended)

### For the new npm-based CLI (preferred from SDK v1.0.4+)
The `@microsoft/power-apps` package v1.0.4+ includes its own CLI. This is the **preferred path** going forward as `pac code` commands will be deprecated.

```bash
npm install @microsoft/power-apps
# CLI available as: npx powerapps <command>
```

### Power Platform environment requirements
1. **Admin must enable Code Apps** in PPAC before developers can push apps
   - PPAC → Manage → Environments → [select env] → Settings → Product → Features → Enable Code Apps
2. End-users need **Power Apps Premium license**
3. Developer needs appropriate Dataverse/environment access

---

## Supported frameworks

- **React** (React 18.2.0 exactly — SDK does NOT support React 19)
- **Vue 3**
- **Vanilla TypeScript/JavaScript**
- **Angular** (community supported)

Recommended starter: React + TypeScript via Vite

---

## Key limitations (know before you code)

- No mobile app support (Power Apps mobile / Power Apps for Windows)
- Can be embedded via iframe in MDA web resources (as of March 2026) — but requires an environment admin to configure the `frame-ancestors` CSP directive in PPAC. Cannot be used as Custom Pages inside MDAs.
- No Power Platform Git integration
- No SharePoint Forms integration
- No Power BI data integration (can be embedded IN Power BI reports via Power Apps Visual)
- No native Azure Application Insights (use npm package workaround — see skill 09)
- Environment variables are not yet supported (store config in Dataverse or use getContext() to detect env)
- Many-to-many Dataverse relationships are not officially supported yet
- No external API calls — only Power Platform connectors
- React 18.2.0 required exactly (not 19, not 18.3)

---

## Official resources

- Docs: https://learn.microsoft.com/en-us/power-apps/developer/code-apps/
- GitHub samples & templates: https://github.com/microsoft/PowerAppsCodeApps
- Quickstart: https://learn.microsoft.com/en-us/power-apps/developer/code-apps/quickstart
- npm CLI quickstart: https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/npm-quickstart
