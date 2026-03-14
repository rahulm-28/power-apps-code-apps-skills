# Skill: Power Apps SDK API Reference

## Package

```bash
npm install @microsoft/power-apps
```

Always use `^1.0.3` or higher. v1.0.0 is deprecated.

---

## Critical: removed vs available APIs

| Pattern | Status | Note |
|---|---|---|
| `initialize()` | ❌ REMOVED in v1.0 | Do not call — data is available immediately |
| `context.webAPI` | ❌ NOT available | PCF API only |
| `context.parameters` | ❌ NOT available | PCF API only |
| `Xrm.WebApi` | ❌ NOT available | PCF/MDA only |
| `getContext()` | ✅ Use this | Returns `Promise<IContext>` |
| Generated service classes | ✅ Use these | Created by `pac code add-data-source` |
| `setConfig()` | ✅ Use for telemetry | Sets global SDK config |

---

## getContext()

```typescript
import { getContext } from "@microsoft/power-apps/app";

const ctx = await getContext(); // must await

// IContext shape:
// ctx.app.appId          — string
// ctx.app.environmentId  — string
// ctx.app.queryParams    — Record<string, string>
// ctx.user.fullName      — string
// ctx.user.objectId      — string (AAD GUID)
// ctx.user.tenantId      — string
// ctx.user.userPrincipalName — string
// ctx.host.sessionId     — string (correlates with platform telemetry)
```

Full hook implementation: `shared/templates/usePowerAppsContext.ts`

---

## Generated service classes

Running `pac code add-data-source` generates two files per connector:
- `src/generated/models/<Name>Model.ts` — TypeScript interfaces
- `src/generated/services/<Name>Service.ts` — typed service class

**Never edit generated files.** They are overwritten on re-run.

### Tabular services (Dataverse, SharePoint, SQL)

```typescript
import { ContactService } from "./generated/services/ContactService";

// All operations accept typed query options
const result = await ContactService.getAll({
  select: ["fullname", "emailaddress1"],
  filter: "statecode eq 0",
  orderBy: "fullname asc",
  top: 50
});
// result.data — typed array

await ContactService.create({ fullname: "Jane Smith" });
await ContactService.update(id, { jobtitle: "Developer" });
await ContactService.delete(id);

// Dataverse only
const meta = await ContactService.getMetadata();
```

### Non-tabular services (Office 365 Users, Teams, etc.)

Each connector exposes its own action methods matching the connector's API:

```typescript
import { Office365UsersService } from "./generated/services/Office365UsersService";

const me = await Office365UsersService.MyProfile_V2("id,displayName,jobTitle");
const reports = await Office365UsersService.DirectReports_V2(me.data.id, "id,displayName");
```

Method names map directly to the connector's action names. Check the generated service file for the full list.

---

## setConfig()

Call once early in app startup — before component rendering:

```typescript
import { setConfig } from "@microsoft/power-apps/app";

setConfig({
  logger: {
    logMetric: (value) => {
      // Platform calls this with: sessionLoadSummary, networkLoadSummary
      myTelemetry.track(value.type, value.data);
    }
  }
});
```

---

## Authorization patterns (enterprise)

Code Apps inherit Power Platform sharing permissions but do not expose Dataverse security roles via the SDK directly. For role-based UI, query the user's roles at startup:

```typescript
import { getContext } from "@microsoft/power-apps/app";
import { SystemuserroleService } from "./generated/services/SystemuserroleService";

// After: pac code add-data-source -a dataverse -t systemuserrole
const ctx = await getContext();
const { data: roles } = await SystemuserroleService.getAll({
  filter: `_systemuserid_value eq '${ctx.user.objectId}'`,
  select: ["roleid", "name"]
});

const isAdmin = roles.some(r => r.name === "System Administrator");
```

Alternative: store allowed roles in a Dataverse config table and check at startup. This is more portable and avoids querying system tables.

> Do not use `ctx.user.objectId` as an authorization source — it identifies who the user is, not what they can do. Always enforce access in Dataverse row-level security and use UI role checks only to show/hide controls.

---

## Loading pattern in React

No `initialize()` is needed. Gate data calls on an async state flag:

```typescript
const [data, setData] = useState([]);
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  ContactService.getAll({ select: ["fullname"], top: 100 })
    .then(r => setData(r.data))
    .finally(() => setIsLoading(false));
}, []);
```

Full reusable context hook: `shared/templates/usePowerAppsContext.ts`
