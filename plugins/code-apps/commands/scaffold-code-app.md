# Command: /scaffold-code-app

Scaffold a new Power Apps Code App from scratch with the correct Vite + SDK setup.

---

## Step 1 — Gather from user

Ask if not already provided:
1. **App name** — display name in Power Platform (e.g. "Leave Management App")
2. **Framework** — React (default), Vue, or vanilla TypeScript
3. **Fluent UI** — yes (recommended) or no
4. **Description** — one sentence for `pac code init`
5. **Environment** — which Power Platform environment to target

Derive a kebab-case directory name from the app name (e.g. `leave-management-app`).

---

## Step 2 — Create project from official starter

```bash
npx degit github:microsoft/PowerAppsCodeApps/templates/starter <dir-name>
cd <dir-name>
npm install
```

If the starter template is unavailable, fall back to:
```bash
npm create vite@latest <dir-name> -- --template react-ts
cd <dir-name>
npm install @microsoft/power-apps react@18.2.0 react-dom@18.2.0 --save-exact
npm install --save-dev @microsoft/power-apps-vite @vitejs/plugin-react concurrently typescript
```

---

## Step 3 — Write vite.config.ts (must be exact)

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { powerApps } from "@microsoft/power-apps-vite/plugin";

export default defineConfig({
  base: "./",
  server: { host: "::", port: 3000 },
  plugins: [react(), powerApps()],
  resolve: { alias: { "@": "/src" } }
});
```

Both `react()` and `powerApps()` are required. Port 3000 is required.

---

## Step 4 — Verify package.json scripts (must be exact)

```json
"dev":   "concurrently \"vite\" \"pac code run\"",
"build": "tsc -b && vite build"
```

And dependencies must include:
```json
"@microsoft/power-apps": "^1.0.3",
"react": "18.2.0",
"react-dom": "18.2.0"
```

---

## Step 5 — Install Fluent UI (if requested)

```bash
npm install @fluentui/react-components @fluentui/react-icons
```

---

## Step 6 — Create folder structure

```
src/
├── components/
├── generated/        ← do not touch — written by pac code add-data-source
├── hooks/
├── pages/
├── utils/
├── App.tsx
└── main.tsx
```

---

## Step 7 — Copy and adapt starter source files

Copy these templates from `shared/templates/` and adapt as needed:

- `shared/templates/usePowerAppsContext.ts` → `src/hooks/usePowerAppsContext.ts`
  - No changes needed
- `shared/templates/App.tsx` → `src/App.tsx`
  - Update the `HomePage` import to match the actual entry page name

Write `src/pages/HomePage.tsx` as a minimal greeting using `context.user.fullName`.
Write `src/main.tsx` with `ReactDOM.createRoot(document.getElementById("root")!).render(<App />)`.

---

## Step 8 — Authenticate and initialise

```bash
pac auth list                          # check existing profiles
# pac auth create                      # if no profile
pac env select --environment <name>    # select target environment
pac code init --displayname "<App Name>" --description "<description>"
```

This generates `power.config.json`. If `add-data-source` later fails with "Invalid URI format", add `"region": "prod"` to `power.config.json`.

---

## Step 9 — Report to user

- Directory created and ready
- Run `npm run dev` to start — terminal will print the local test URL
- Next: `/add-connector` or `/setup-dataverse` to wire data
- Next: `/deploy-code-app` to publish

---

## What NOT to do

- Do not install React 19 — pin `react@18.2.0` exactly
- Do not omit `powerApps()` from vite.config.ts
- Do not use a single-server dev script (`vite` only)
- Do not call `initialize()` anywhere
- Do not use `context.webAPI` or any PCF APIs
