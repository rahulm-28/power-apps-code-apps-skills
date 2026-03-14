# Skill: ALM, Deployment & Solutions

## Build and deploy — the basics

```bash
# Build the app
npm run build
# Output: dist/ folder

# Deploy to Power Platform
pac code push
# On success: returns a Power Apps URL to run the app
```

`pac code push` reads `power.config.json` for the target environment and app metadata.

---

## Wrapping in a solution (recommended for production)

Associating a Code App with a solution enables:
- Managed/unmanaged solution packaging
- Environment-to-environment promotion (Dev → Test → Prod)
- Version control and rollback
- Connection references for connector portability

### Step 1: Create or get a solution

```bash
# List existing solutions
pac solution list

# Create a new solution
pac solution init --publisher-name "BinaryRepublik" --publisher-prefix "br" --outputDirectory "solution"
```

### Step 2: Push app into the solution

```bash
pac code push --solution-name <SolutionUniqueName>
```

### Step 3: Export the solution

```bash
# Unmanaged (for Dev/source control)
pac solution export --path ./artifacts/MySolution.zip --name MySolution

# Managed (for Test/Prod deployment)
pac solution export --path ./artifacts/MySolution_managed.zip --name MySolution --managed
```

### Step 4: Import to another environment

```bash
# Switch to target environment first
pac auth create  # authenticate to target env
pac env select --environment <target-env-id>

# Import
pac solution import --path ./artifacts/MySolution_managed.zip
```

---

## Connection references (best practice for multi-env)

Instead of binding to a specific connection ID, use connection references. This makes your solution portable across environments.

```bash
# List connection references in a solution
pac code list-connection-references --solution <SolutionUniqueName>

# Add data source with connection reference instead of direct connection
pac code add-data-source -a shared_office365users --connection-reference <ConnectionReferenceId> --solution <SolutionUniqueName>
```

When importing the solution to a new environment, Power Platform will prompt admins to map connection references to local connections.

---

## CI/CD with GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Code App

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Build app
        run: npm run build

      - name: Install PAC CLI
        run: npm install -g @microsoft/powerplatform-cli

      - name: Authenticate to Power Platform
        run: |
          pac auth create \
            --url ${{ secrets.PP_ENVIRONMENT_URL }} \
            --applicationId ${{ secrets.PP_CLIENT_ID }} \
            --clientSecret ${{ secrets.PP_CLIENT_SECRET }} \
            --tenant ${{ secrets.PP_TENANT_ID }}

      - name: Deploy Code App
        run: pac code push
```

Store these GitHub Secrets:
- `PP_ENVIRONMENT_URL` — e.g. `https://yourorg.crm.dynamics.com`
- `PP_CLIENT_ID` — Service Principal App ID
- `PP_CLIENT_SECRET` — Service Principal secret
- `PP_TENANT_ID` — AAD Tenant ID

---

## Updating the app

After making changes:

```bash
npm run build
pac code push
```

`pac code push` creates a new version of the existing app (identified by app ID in `power.config.json`). The app URL stays the same — users see the new version on next refresh.

---

## Environment promotion checklist

When moving from Dev to Test/Prod:

1. Export solution as managed from Dev
2. Import to Test; update connection references to Test connections
3. Verify app runs in Test
4. Export from Test (or re-export from Dev), import to Prod
5. Update connection references in Prod

> ⚠️ Code Apps do NOT yet support Power Platform Git integration. Use solution export/import for ALM.

---

## Sharing the app

After `pac code push`, share via Power Apps portal:
- Open [make.powerapps.com](https://make.powerapps.com)
- Find the app under **Apps**
- Click **Share** and add users or AAD groups

End users need a **Power Apps Premium license** to run Code Apps.

---

## Deleting a data source

```bash
pac code delete-data-source --dataSourceName <name> -a <apiId>
```
