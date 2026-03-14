# Command: /create-solution

Wrap the Code App in a Power Platform solution for proper ALM, environment promotion, and connection reference management.

## When to use

Use when:
- Moving from Dev to Test/Prod
- The app needs to be version-controlled and promoted via managed solutions
- The team uses DevOps pipelines for deployment
- Connection references are needed for environment-portable connectors

---

## Steps the agent must follow

### Step 1 — Gather information

Ask the user:
1. **Publisher name** — usually the company or individual name (e.g. "Contoso", "RahulMittal")
2. **Publisher prefix** — 3-8 char prefix for new components (e.g. "br", "con")
3. **Solution name** — unique name for the solution (e.g. "LeaveManagementApp")
4. **Solution display name** — friendly name (e.g. "Leave Management Application")
5. **Managed or unmanaged first?** — unmanaged for Dev/source control, managed for Test/Prod

### Step 2 — List existing solutions

```bash
pac solution list
```

Ask if they want to use an existing solution or create a new one.

### Step 3A — Create a new solution (if needed)

```bash
mkdir solution
pac solution init \
  --publisher-name "<PublisherName>" \
  --publisher-prefix "<prefix>" \
  --outputDirectory "solution"
```

Then add the solution to Power Platform:
```bash
pac solution import --path solution  # Or push via solution writer
```

Or create directly in Power Apps portal:
1. Go to make.powerapps.com → Solutions → + New solution
2. Fill in Display Name, Name, Publisher
3. Click Create

### Step 3B — Use existing solution

```bash
# Get the solution unique name
pac solution list
```

Note the **Unique Name** (not the display name).

### Step 4 — Push the Code App into the solution

```bash
npm run build
pac code push --solution-name <SolutionUniqueName>
```

### Step 5 — Add connection references to the solution

For each connector the app uses:

```bash
# List connection references in the solution
pac code list-connection-references --solution <SolutionUniqueName>

# Re-add data sources using connection reference instead of direct connection ID
pac code add-data-source \
  -a shared_office365users \
  --connection-reference <ConnectionReferenceId> \
  --solution <SolutionUniqueName>
```

This binds the connector to a connection reference instead of a specific connection, making the solution portable across environments.

### Step 6 — Export the solution

```bash
# Create artifacts directory
mkdir -p artifacts

# Export unmanaged (for source control / Dev)
pac solution export \
  --path ./artifacts/<SolutionName>.zip \
  --name <SolutionUniqueName>

# Export managed (for Test/Prod deployment)
pac solution export \
  --path ./artifacts/<SolutionName>_managed.zip \
  --name <SolutionUniqueName> \
  --managed
```

### Step 7 — Create .gitignore additions

Add to `.gitignore`:

```
# Power Platform artifacts
artifacts/
power.config.json  # Contains environment-specific IDs — don't commit
dist/
node_modules/
```

Note: Some teams DO commit `power.config.json` for the Dev environment. Guide the user based on their workflow.

### Step 8 — Create a GitHub Actions workflow (if requested)

Create `.github/workflows/deploy-code-app.yml`:

```yaml
name: Deploy Code App

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: TypeScript check
        run: npx tsc --noEmit

      - name: Build
        run: npm run build

      - name: Install PAC CLI
        run: npm install -g @microsoft/powerplatform-cli

      - name: Authenticate to Power Platform
        run: |
          pac auth create \
            --url "${{ secrets.PP_ENVIRONMENT_URL }}" \
            --applicationId "${{ secrets.PP_CLIENT_ID }}" \
            --clientSecret "${{ secrets.PP_CLIENT_SECRET }}" \
            --tenant "${{ secrets.PP_TENANT_ID }}"

      - name: Deploy Code App
        run: pac code push --solution-name "${{ vars.PP_SOLUTION_NAME }}"

      - name: Export solution
        run: |
          pac solution export \
            --path ./artifacts/${{ vars.PP_SOLUTION_NAME }}_managed.zip \
            --name ${{ vars.PP_SOLUTION_NAME }} \
            --managed

      - name: Upload artifact
        uses: actions/upload-artifact@v4
        with:
          name: solution-managed
          path: artifacts/*.zip
```

**Required GitHub Secrets:**
- `PP_ENVIRONMENT_URL` — e.g. `https://yourorg.crm.dynamics.com`
- `PP_CLIENT_ID` — Service Principal Application ID
- `PP_CLIENT_SECRET` — Service Principal secret
- `PP_TENANT_ID` — AAD Tenant ID

**Required GitHub Variables:**
- `PP_SOLUTION_NAME` — Unique name of the solution

### Step 9 — Explain environment promotion

Tell the user:

```
To promote from Dev → Test → Prod:

1. Export managed solution from Dev:
   pac solution export --path ./artifacts/MySolution_managed.zip --name MySolution --managed

2. Switch to Test environment:
   pac auth create  (authenticate to Test)
   pac env select --environment "Test Environment"

3. Import to Test:
   pac solution import --path ./artifacts/MySolution_managed.zip

4. Map connection references to Test connections:
   (Power Apps portal → Solutions → [solution] → Connection References → map each one)

5. Repeat steps 1-4 for Prod when Test is validated.
```

### Step 10 — Report success

- Solution name and publisher
- Files generated: solution manifest, GitHub Actions workflow (if created)
- Artifacts location
- Reminder: do NOT commit `power.config.json` with production environment IDs
- Next steps: set up GitHub Secrets for CI/CD automation
