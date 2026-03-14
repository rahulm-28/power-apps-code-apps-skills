# Skill: Power Platform Connector Patterns

## How connectors work in Code Apps

Code Apps access Power Platform connectors via **connection references** — not direct API calls. The `@microsoft/power-apps` SDK manages authentication tokens and proxies all connector calls through the Power Platform runtime.

You **cannot** call external REST APIs directly. All data access must go through a Power Platform connector.

---

## Step 1: Create a connection in Power Apps portal

Before you can add a connector to your Code App, a connection must exist in your environment:

1. Go to [make.powerapps.com](https://make.powerapps.com)
2. Navigate to **Connections** (left nav)
3. Click **+ New connection**
4. Search and select your connector (e.g. "Office 365 Users")
5. Click **Create** and authenticate

---

## Step 2: List available connections

```bash
pac connection list
```

Sample output:
```
ConnectionId                          ApiId                                 DisplayName
dea7285872b94e1c992a6c16ff80a548     shared_office365users                 Office 365 Users
abc123def456789012345678901234567     shared_sharepointonline               SharePoint
```

Copy the **ApiId** and **ConnectionId** — you need both.

---

## Step 3: Add the data source

### Non-tabular connector (e.g. Office 365 Users, Teams, Outlook)

```bash
pac code add-data-source -a <apiId> -c <connectionId>
```

Example:
```bash
pac code add-data-source -a "shared_office365users" -c "dea7285872b94e1c992a6c16ff80a548"
```

### Tabular connector (e.g. SharePoint, SQL)

```bash
pac code add-data-source -a <apiId> -c <connectionId> -d <dataset> -t <table>
```

Example for SharePoint:
```bash
# First list datasets (SharePoint sites)
pac code list-datasets -a shared_sharepointonline -c <connectionId>

# Then list tables in a dataset
pac code list-tables -a shared_sharepointonline -c <connectionId> -d "https://contoso.sharepoint.com/sites/MySite"

# Then add the data source
pac code add-data-source -a shared_sharepointonline -c <connectionId> -d "https://contoso.sharepoint.com/sites/MySite" -t "Announcements"
```

### SQL connector

```bash
# List datasets (servers)
pac code list-datasets -a shared_sql -c <connectionId>

# List tables
pac code list-tables -a shared_sql -c <connectionId> -d "default,myserver.database.windows.net,mydb"

# List stored procedures
pac code list-sql-stored-procedures -a shared_sql -c <connectionId> -d "default,myserver.database.windows.net,mydb"

# Add the data source
pac code add-data-source -a shared_sql -c <connectionId> -d "default,myserver.database.windows.net,mydb" -t "dbo.Employees"
```

---

## Step 4: Generated files

After running `add-data-source`, two files appear in `src/generated/`:

```
src/generated/
├── models/
│   └── Office365UsersModel.ts      # TypeScript interfaces
└── services/
    └── Office365UsersService.ts    # Service class with typed methods
```

> ⚠️ Never edit these files. Re-run `pac code add-data-source` to update.

---

## Common API IDs (connectors)

| Connector | API ID |
|---|---|
| Dataverse | `shared_commondataserviceforapps` or `dataverse` |
| SharePoint | `shared_sharepointonline` |
| Office 365 Users | `shared_office365users` |
| Office 365 Outlook | `shared_office365` |
| Microsoft Teams | `shared_teams` |
| Azure Blob Storage | `shared_azureblob` |
| SQL Server | `shared_sql` |
| OneDrive for Business | `shared_onedriveforbusiness` |
| Planner | `shared_planner` |
| Copilot Studio | `shared_microsoftcopilotstudio` |
| Power BI | `shared_powerbi` |
| Azure Key Vault | `shared_keyvault` |
| HTTP with Azure AD | `shared_webcontents` |

---

## Usage examples

### Office 365 Users

```typescript
import { Office365UsersService } from "./generated/services/Office365UsersService";

// Current user's profile
const me = await Office365UsersService.MyProfile_V2(
  "id,displayName,jobTitle,userPrincipalName,mail,department"
);
console.log(me.data.displayName);

// Search users
const results = await Office365UsersService.SearchUser_V2("Jane Smith");

// Get direct reports
const reports = await Office365UsersService.DirectReports_V2(
  me.data.id,
  "id,displayName,jobTitle"
);

// Get user photo
const photo = await Office365UsersService.UserPhoto_V2(me.data.id);
```

### SharePoint (tabular)

```typescript
import { AnnouncementsService } from "./generated/services/AnnouncementsService";

// Get all items
const items = await AnnouncementsService.getAll({
  select: ["Title", "Body", "Expires"],
  filter: "Expires gt '" + new Date().toISOString() + "'",
  orderBy: "Modified desc",
  top: 20
});

// Create item
const newItem = await AnnouncementsService.create({
  Title: "New Announcement",
  Body: "Content here"
});

// Update item
await AnnouncementsService.update(itemId, { Title: "Updated" });
```

### Microsoft Teams

```typescript
import { TeamsService } from "./generated/services/TeamsService";

// List joined teams
const teams = await TeamsService.GetMyJoinedTeams();

// Send message to channel
await TeamsService.SendMessage(teamId, channelId, {
  body: { content: "Hello from Code App!" }
});
```

---

## User consent dialog

When a user runs the app for the first time, Power Platform shows a consent dialog for each connector. This is automatic and managed by the platform — no code needed.

To suppress the consent dialog for custom connectors using Entra ID OAuth, configure it in PPAC under **Connections** settings.

---

## Custom connectors

Custom connectors let you call your own REST APIs through Power Platform — required when you need to hit an internal enterprise API that doesn't have a standard connector.

### Creating a custom connector

1. Go to **make.powerapps.com → Data → Custom Connectors → + New custom connector**
2. Define the API: import from OpenAPI spec, Postman collection, or define manually
3. Set authentication (API key, OAuth 2.0, Azure AD, Basic)
4. Test and save

### Using a custom connector in a Code App

Once the custom connector exists, use it exactly like a standard connector:

```bash
# List connections — your custom connector will appear with its API ID
pac connection list

# The API ID for custom connectors follows the pattern:
# shared_<connectorLogicalName>
# e.g. shared_myenterpriseapi

pac code add-data-source -a "shared_myenterpriseapi" -c <connectionId>
```

This generates typed service files in `src/generated/` just like any other connector.

> ⚠️ Enterprise note: custom connectors must be created in the same environment as the Code App, or added to the solution and imported. For multi-env, use connection references — not direct connection IDs — so the solution is portable.

---

## Removing a data source

```bash
pac code delete-data-source --dataSourceName <name> -a <apiId>
```

---

## Troubleshooting

**"Invalid URI format" on add-data-source**
→ Add `"region": "prod"` to `power.config.json` and retry.

**Environment ID mismatch**
→ Run `pac env who` and compare `Environment ID` with `power.config.json`. Re-select environment with `pac env select` if needed.

**Connection not found**
→ Ensure you're authenticated to the correct environment with `pac auth list` and `pac auth select`.
