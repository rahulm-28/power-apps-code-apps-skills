# Skill: Critical Gotchas & Limitations

This is the most important skill file. Violating these rules causes runtime failures, broken deployments, or silent errors.

---

## SDK gotchas

### ❌ DO NOT call `initialize()`

```typescript
// WRONG — initialize() was REMOVED in SDK v1.0
import { initialize } from "@microsoft/power-apps/app";
await initialize(); // This will throw or do nothing

// RIGHT — no initialization needed, use services directly
import { ContactService } from "./generated/services/ContactService";
const contacts = await ContactService.getAll({ top: 10 });
```

### ❌ DO NOT use PCF APIs

```typescript
// WRONG — these are PCF APIs, not Code Apps APIs
context.webAPI.retrieveMultipleRecords(...)
context.parameters.myField.raw
Xrm.WebApi.retrieveMultipleRecords(...)

// RIGHT — use generated service classes
import { ContactService } from "./generated/services/ContactService";
ContactService.getAll({ select: ["fullname"] })
```

### ⚠️ React version must be exactly 18.2.0

```json
// WRONG — React 19 causes SDK compilation errors
"react": "^19.0.0"

// RIGHT — pin exactly
"react": "18.2.0",
"react-dom": "18.2.0"
```

Use `--save-exact` flag when installing: `npm install react@18.2.0 react-dom@18.2.0 --save-exact`

---

## Environment gotchas

### ⚠️ Admin MUST enable Code Apps before push works

`pac code push` fails silently or with cryptic errors if Code Apps is not enabled.

**Steps to enable (admin required):**
1. [Power Platform Admin Center](https://admin.powerplatform.microsoft.com)
2. Manage → Environments → [your environment] → Settings → Product → Features
3. Toggle **Enable Code Apps** → ON → Save

**Symptom:** `pac code push` returns "does not allow this operation for this Code app"

### ⚠️ "Invalid URI format" on add-data-source

Add `"region": "prod"` to `power.config.json`:

```json
{
  "appId": "...",
  "environmentId": "...",
  "displayName": "My App",
  "region": "prod"
}
```

### ⚠️ Environment ID mismatch

If `pac env who` shows a different Environment ID than `power.config.json`:

```bash
pac auth list
pac auth select --index <n>  # Select correct auth profile
pac env who                   # Verify
```

---

## Architecture gotchas

### ⚠️ Code Apps CAN be iframed in MDAs — but require admin CSP setup

As of March 2026, Code Apps **can** be embedded via iframe in Model-Driven App web resources. They **cannot** be used as Custom Pages.

**To enable iframe embedding:**
1. Deploy the Code App first (`pac code push`)
2. Environment admin must update the CSP `frame-ancestors` directive in PPAC to include the MDA org URL (e.g. `https://<org>.crm.dynamics.com`)
3. Without the CSP update, the browser silently blocks the frame with: `Refused to frame ... because it violates Content Security Policy`

**Iframe URL format:**
```html
<iframe
  src="https://apps.powerapps.com/play/e/{environmentId}/app/{appId}?tenantid={tenantId}"
  width="1200" height="800"
  title="My Code App">
</iframe>
```

**Key caveats:**
- Same-tenant users only — external/guest users outside the tenant cannot access the embedded app
- Requires environment admin privileges to configure CSP (developers cannot self-serve)
- For device APIs (camera, microphone, etc.), add `allow="geolocation; microphone; camera"` to the iframe tag

**Still not supported:**
- Custom Pages inside MDAs (use Canvas Apps for that)
- PCF alternative remains available if iframe is not viable

### ❌ Code Apps do NOT run on mobile

- Power Apps mobile app: ❌ not supported
- Power Apps for Windows: ❌ not supported
- Browser on mobile: ✅ works (responsive web)

### ❌ Code Apps do NOT support these features

| Feature | Status | Alternative |
|---|---|---|
| Power Platform Git integration | ❌ | Solution export/import |
| SharePoint Forms integration | ❌ | Canvas App with SharePoint forms |
| Power BI data integration | ❌ (PowerBIIntegration function) | Embed Code App IN Power BI via Power Apps Visual |
| Native App Insights (config) | ❌ | Use npm `@microsoft/applicationinsights-web` |
| Environment variables | ❌ | Store in Dataverse settings table |
| Many-to-many relationships | ❌ (officially) | Use junction entity with 1:N |
| External REST API calls | ❌ | Use HTTP connector or custom connector |
| SAS IP restriction | ❌ | — |

---

## Dev server gotchas

### ⚠️ Two servers required in development

```bash
# WRONG — only runs Vite, no Power Platform auth proxy
npm run dev:vite

# RIGHT — runs both Vite AND pac code run
npm run dev
```

Without `pac code run`, connector calls will fail with auth errors locally.

### ⚠️ Browser local network access (since Dec 2025)

Chrome and Edge now block localhost requests from public origins by default. During development:
- Chrome: `chrome://flags` → "Block insecure private network requests" → Disabled
- Or allow the permission prompt when it appears in the browser
- For testing via Power Apps URL: ensure you open in the same browser profile as your M365 tenant

### ⚠️ Port 3000 is the default expected port

The SDK dev configuration defaults to port 3000. If Vite picks a different port, the local test URL won't work. Keep `port: 3000` in `vite.config.ts`.

---

## Data source gotchas

### ⚠️ Generated files must not be edited

Files in `src/generated/` are regenerated every time you run `pac code add-data-source`. Any manual edits will be overwritten.

### ⚠️ Copilot Studio: use ExecuteCopilotAsyncV2 only

```typescript
// WRONG — fire-and-forget, returns ConversationId only, no response
CopilotStudioService.ExecuteCopilot(...)

// RIGHT — waits for agent response
CopilotStudioService.ExecuteCopilotAsyncV2(...)
```

### ⚠️ Dataverse table names are logical names (lowercase with underscores)

```bash
# WRONG
pac code add-data-source -a dataverse -t Contact
pac code add-data-source -a dataverse -t LeaveRequest

# RIGHT
pac code add-data-source -a dataverse -t contact
pac code add-data-source -a dataverse -t cr123_leaverequest
```

---

## Licensing reminder

- **Developers** need appropriate Dataverse/environment permissions
- **End users** need **Power Apps Premium** license to run Code Apps
- Code Apps follow canvas app sharing limits in managed environments

---

## Web resource fallback

If Code Apps cannot be enabled in your environment (e.g. admin refuses), you can deploy the same React app as a **Web Resource**:

1. Build as a single-file app using `vite-plugin-singlefile`
2. Upload the HTML file as a web resource in Dataverse
3. Open from a model-driven app's sitemap or form

This loses Power Platform connector support but keeps the React UI. See the commands for the web resource fallback option.
