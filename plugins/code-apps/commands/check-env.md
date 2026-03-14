# Command: /check-env

Validate all prerequisites, environment settings, authentication, and project state before development or deployment.

## When to use

- Before starting a new Code App project
- When `pac code push` or `pac code add-data-source` fails with cryptic errors
- When switching between environments or auth profiles
- As a diagnostic when anything isn't working

---

## Steps the agent must follow

### Step 1 — Check Node.js

```bash
node --version
```

- Must be LTS version (18.x or 20.x recommended)
- If not installed: direct to https://nodejs.org → download LTS

### Step 2 — Check PAC CLI

```bash
pac --version
```

- Must be installed. Latest version recommended.
- If not installed:
  ```bash
  npm install -g @microsoft/powerplatform-cli
  ```
  Or download from https://aka.ms/PowerPlatformCLI

### Step 3 — Check npm and key packages

```bash
npm --version
npx --version
```

If inside a project directory:
```bash
node -e "const p = require('./package.json'); console.log('@microsoft/power-apps:', p.dependencies?.['@microsoft/power-apps'] || 'NOT FOUND')"
node -e "const p = require('./package.json'); console.log('react:', p.dependencies?.['react'] || 'NOT FOUND')"
```

**Report any issues:**
- `@microsoft/power-apps` missing → run `npm install @microsoft/power-apps`
- `react` version is not `18.2.0` → run `npm install react@18.2.0 react-dom@18.2.0 --save-exact`

### Step 4 — Check PAC CLI authentication

```bash
pac auth list
```

**Scenarios:**
- **No profiles** → User needs to authenticate:
  ```bash
  pac auth create
  # Follow browser-based sign-in
  ```
- **Multiple profiles** → Show list, ask which to use, then:
  ```bash
  pac auth select --index <n>
  ```
- **One profile** → confirm it's the right tenant/user

### Step 5 — Check active environment

```bash
pac env who
```

Parse and display:
- **Friendly Name** — environment display name
- **Org URL** — environment URL
- **Environment ID** — GUID
- **User Email** — authenticated user

**If wrong environment:**
```bash
pac env list
pac env select --environment <name-or-id>
```

### Step 6 — Check power.config.json (if in a project)

If `power.config.json` exists:

```bash
cat power.config.json
```

Verify:
- `environmentId` matches the `Environment ID` from `pac env who`
- `appId` is present (means app was initialized)
- `region` is set (add `"region": "prod"` if missing and connector issues occur)

**If mismatch:** warn the user and suggest running `pac env select` to realign.

### Step 7 — Check Code Apps enabled in environment

Run this diagnostic and guide the user:

```
⚠️  IMPORTANT: Code Apps must be enabled by an environment admin before you can push apps.

To verify or enable Code Apps:
1. Go to https://admin.powerplatform.microsoft.com
2. Manage → Environments → [select your environment]
3. Settings → Product → Features
4. Find "Power Apps code apps" → Enable Code Apps toggle → ON → Save

If you're not an admin, ask your Power Platform admin to enable this.
```

There is no PAC CLI command to check this programmatically — the user must verify manually.

### Step 8 — Check vite.config.ts (if in a project)

Read `vite.config.ts` and check:
- `port: 3000` is set in server config
- `powerApps()` plugin is included
- `react()` plugin is included
- `base: "./"` is set

Report any issues with exact fix instructions.

### Step 9 — Check package.json scripts (if in a project)

Read `package.json` and verify:
- `"dev"` script includes both `vite` AND `pac code run`
- `"build"` script is `"tsc -b && vite build"`

### Step 10 — Print environment health report

Output a clean summary:

```
=== Power Apps Code Apps Environment Check ===

✅ Node.js: v20.11.0 (LTS)
✅ PAC CLI: 2.4.1
✅ Auth profile: user@contoso.com (Contoso tenant)
✅ Environment: Contoso Dev (https://contoso-dev.crm.dynamics.com)
⚠️  power.config.json: environment ID mismatch — re-run `pac env select`
✅ vite.config.ts: powerApps() plugin present, port 3000 configured
✅ package.json: dev script includes pac code run
⚠️  Code Apps enabled: verify manually in PPAC (link above)

React version: 18.2.0 ✅
@microsoft/power-apps: ^1.0.3 ✅

Issues to fix:
1. Run `pac env select --environment "Contoso Dev"` to realign environment
2. Confirm Code Apps is enabled in PPAC with your admin
```

Use ✅ for passing checks, ⚠️ for warnings, ❌ for blocking errors.

---

## Quick fix commands reference

```bash
# Install PAC CLI
npm install -g @microsoft/powerplatform-cli

# Authenticate
pac auth create

# List and select environment
pac env list
pac env select --environment <name-or-id>

# Verify current environment
pac env who

# Install correct React version
npm install react@18.2.0 react-dom@18.2.0 --save-exact

# Install SDK
npm install @microsoft/power-apps

# Install all dependencies
npm install
```
