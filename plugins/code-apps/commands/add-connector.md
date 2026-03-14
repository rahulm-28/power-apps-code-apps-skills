# Command: /add-connector

Add a Power Platform connector to the Code App and generate a typed hook for it.

---

## Step 1 — Gather from user

1. **Which connector?** — e.g. "Office 365 Users", "SharePoint", "Teams", "SQL Server"
2. **For tabular connectors** — which site/database and which table/list?
3. **Existing connection?** — do they have one in Power Apps, or do they need to create it?

---

## Step 2 — Verify project state

Check `power.config.json` exists. If not, tell the user to run `/scaffold-code-app` first.

```bash
pac env who
```

---

## Step 3 — List connections and resolve

```bash
pac connection list
```

Show the user available connections for their chosen connector.

**If no connection exists:**
> "You don't have a [Connector] connection yet. Go to make.powerapps.com → Connections → + New connection → search '[Connector]' → Create. Then come back."

---

## Step 4 — Add the data source

### Non-tabular connectors (Office 365 Users, Teams, Outlook, etc.)

```bash
pac code add-data-source -a "<apiId>" -c "<connectionId>"
```

### Tabular connectors (SharePoint, SQL)

```bash
# List datasets
pac code list-datasets -a "<apiId>" -c "<connectionId>"

# List tables in dataset
pac code list-tables -a "<apiId>" -c "<connectionId>" -d "<dataset>"

# Add
pac code add-data-source -a "<apiId>" -c "<connectionId>" -d "<dataset>" -t "<table>"
```

**Common API IDs:**

| Connector | API ID |
|---|---|
| Office 365 Users | `shared_office365users` |
| Office 365 Outlook | `shared_office365` |
| Microsoft Teams | `shared_teams` |
| SharePoint | `shared_sharepointonline` |
| SQL Server | `shared_sql` |
| OneDrive for Business | `shared_onedriveforbusiness` |
| Planner | `shared_planner` |
| Azure Blob Storage | `shared_azureblob` |
| Power BI | `shared_powerbi` |
| Copilot Studio | `shared_microsoftcopilotstudio` |

---

## Step 5 — Confirm generated files

Verify these exist after running `add-data-source`:
- `src/generated/models/<ConnectorName>Model.ts`
- `src/generated/services/<ConnectorName>Service.ts`

---

## Step 6 — Write a typed hook

Create `src/hooks/use<ConnectorName>.ts`. Use these patterns based on connector type:

### For Office 365 Users

```typescript
import { useState, useEffect } from "react";
import { Office365UsersService } from "../generated/services/Office365UsersService";

export function useCurrentUser() {
  const [profile, setProfile] = useState<{
    id: string; displayName: string; jobTitle: string;
    userPrincipalName: string; mail: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    Office365UsersService.MyProfile_V2(
      "id,displayName,jobTitle,userPrincipalName,mail"
    )
      .then((r) => setProfile(r.data as typeof profile))
      .catch((err) => setError(err instanceof Error ? err : new Error(String(err))))
      .finally(() => setIsLoading(false));
  }, []);

  return { profile, isLoading, error };
}
```

### For tabular connectors (SharePoint, SQL)

Adapt `shared/templates/dataverse-crud-hook.ts` — the structure is identical.
Replace `<TableService>` with the generated service class name.
For read-only lists, remove `create`, `update`, and `remove`.

### For other connectors

Inspect the generated service file to discover available methods and their signatures,
then write a focused hook that exposes only the operations the app needs.

---

## Step 7 — Report to user

- Which connector was added and files generated
- Hook import path and a one-line usage example
- Reminder: do not edit `src/generated/` — re-run this command to update
- Reminder: users will see a consent dialog on first run — this is expected

---

## Error handling

| Error | Fix |
|---|---|
| "Invalid URI format" | Add `"region": "prod"` to `power.config.json` and retry |
| "Environment ID mismatch" | Run `pac env who`, compare with `power.config.json`, re-run `pac env select` |
| Connection not in list | Wrong environment — run `pac env select` to switch |
