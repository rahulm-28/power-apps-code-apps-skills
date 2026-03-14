# Command: /deploy-code-app

Build and deploy the Code App to a Power Platform environment via `pac code push`. Handles auth validation, build, deployment, and post-deploy verification.

## When to use

Use when ready to publish the Code App to Power Platform for the first time, or to push an updated version. Always run after making changes you want live.

---

## Steps the agent must follow

### Step 1 — Confirm intent

Before deploying, confirm with the user:
> "I'm about to build and deploy this Code App to Power Platform. This will publish it (or update the existing version) in your environment. Shall I proceed?"

Wait for confirmation.

### Step 2 — Pre-flight checks

```bash
# Verify auth
pac auth list

# Verify environment
pac env who
```

Show the user which environment they're deploying to. If it looks wrong, stop and ask them to run `pac env select` first.

Verify `power.config.json` exists:
```bash
ls power.config.json
```

If missing: "Run `/scaffold-code-app` first to initialize the project."

### Step 3 — Check Code Apps is enabled

Remind the user:
> "Before deploying, ensure Code Apps is enabled in your environment. PPAC → Environments → [env] → Settings → Product → Features → Enable Code Apps.
> 
> If this is not enabled, `pac code push` will fail with 'does not allow this operation for this Code app'."

### Step 4 — Install dependencies

```bash
npm install
```

### Step 5 — Run TypeScript check

```bash
npx tsc --noEmit
```

If TypeScript errors exist, show them and stop. Do NOT proceed with a build that has type errors.

### Step 6 — Build the app

```bash
npm run build
```

Expected output: `dist/` folder with compiled assets.

If the build fails, show the error and stop. Common issues:
- TypeScript errors → fix types
- Missing imports from `src/generated/` → run the appropriate `/add-connector` or `/setup-dataverse` first
- Vite plugin missing → check `vite.config.ts`

### Step 7 — Deploy

```bash
pac code push
```

**Success:** PAC CLI returns a Power Apps URL like:
```
Code app published successfully.
App URL: https://apps.powerapps.com/play/e/{env-id}/a/{app-id}
```

**Common failures and fixes:**

| Error | Cause | Fix |
|---|---|---|
| "does not allow this operation for this Code app" | Code Apps not enabled in env | Admin enables in PPAC → Features |
| "Unauthorized" / 401 | Auth token expired | `pac auth create` to re-authenticate |
| "Environment ID mismatch" | Wrong environment selected | `pac env select` to re-align |
| "app not found" | First push but wrong app ID | Delete `power.config.json`, re-run `pac code init` |
| Build fails first | TypeScript/Vite errors | Fix errors, re-run |

### Step 8 — Deploy with solution (optional)

If the user wants to associate with a Power Platform solution:

```bash
# List solutions
pac solution list

# Push with solution
pac code push --solution-name <SolutionUniqueName>
```

### Step 9 — Post-deploy verification

After successful push:

```bash
# List deployed code apps
pac code list
```

Show the user:
- App URL to open and test
- How to share: "Go to make.powerapps.com → Apps → find your app → Share → add users or AAD groups"
- Reminder: end users need Power Apps Premium license

### Step 10 — Report success

```
=== Deployment Complete ===

✅ Build: successful (dist/ generated)
✅ Deploy: pac code push completed

App URL: https://apps.powerapps.com/play/e/xxx/a/yyy
Environment: Contoso Dev

Next steps:
• Open the URL above to test your app
• Share via make.powerapps.com → Apps → Share
• End users need Power Apps Premium license
• Run this command again after making changes
```

---

## Updating an existing app

`pac code push` automatically updates the existing app (matched by app ID in `power.config.json`). The app URL remains the same — users see the new version on next page refresh.

## CI/CD deployment (non-interactive)

For automated pipelines using a service principal:

```bash
pac auth create \
  --url $PP_ENVIRONMENT_URL \
  --applicationId $PP_CLIENT_ID \
  --clientSecret $PP_CLIENT_SECRET \
  --tenant $PP_TENANT_ID

npm ci
npm run build
pac code push
```
