# Skill: Dataverse Integration Patterns

## Adding Dataverse tables

```bash
# Logical names only — lowercase, underscores
pac code add-data-source -a dataverse -t contact
pac code add-data-source -a dataverse -t account
pac code add-data-source -a dataverse -t cr123_leaverequest   # custom table
```

Generates per table:
- `src/generated/models/<Table>Model.ts`
- `src/generated/services/<Table>Service.ts`

Run separately for each table. Never edit generated files.

---

## CRUD quick reference

```typescript
import { ContactService } from "./generated/services/ContactService";

// Read many
const { data } = await ContactService.getAll({
  select: ["fullname", "emailaddress1", "jobtitle"],
  filter: "statecode eq 0",
  orderBy: "fullname asc",
  top: 50,
  maxPageSize: 100
});

// Read one
const { data: contact } = await ContactService.get(id, {
  select: ["fullname", "emailaddress1"]
});

// Create — returns { data: { id: string } }
const { data: created } = await ContactService.create({
  fullname: "Jane Smith",
  emailaddress1: "jane@contoso.com"
});

// Update
await ContactService.update(id, { jobtitle: "Senior Developer" });

// Delete
await ContactService.delete(id);

// Dataverse only: table metadata
const { data: meta } = await ContactService.getMetadata();
```

---

## OData filter reference

```
statecode eq 0                                    — active records
contains(fullname, 'Smith')                       — text search
statecode eq 0 and jobtitle eq 'Developer'        — AND condition
createdon gt 2025-01-01                           — date comparison
_ownerid_value eq 'user-guid'                     — lookup field
jobtitle eq 'Dev' or jobtitle eq 'Architect'      — OR condition
```

---

## Table name conventions

| Type | Example logical name |
|---|---|
| Standard table | `contact`, `account`, `systemuser` |
| Custom table | `cr123_leaverequest`, `br_project` |
| Activity table | `task`, `phonecall`, `appointment` |

Custom table names use the publisher prefix in lowercase. Ask the user for the exact logical name if unsure — it differs from the display name.

---

## Multi-table fetching

Import each service independently. For related data, use `Promise.all`:

```typescript
const [contacts, accounts] = await Promise.all([
  ContactService.getAll({ select: ["fullname", "_parentcustomerid_value"], filter: "statecode eq 0" }),
  AccountService.getAll({ select: ["name", "accountid"], filter: "statecode eq 0" })
]);
```

For lookup traversal (e.g. get contact's parent account), filter by the lookup GUID:

```typescript
const { data: parentAccount } = await AccountService.get(
  contact._parentcustomerid_value,
  { select: ["name", "websiteurl"] }
);
```

---

## Known limitations

- **Many-to-many relationships** — not officially supported. Workaround: use junction entity with two 1:N relationships.
- **Bulk operations** — no batch API. Loop and call individually.
- **Environment variables** — not supported. Store per-env config in a Dataverse settings table, select by `ctx.app.environmentId`.
- **Page size / `top` limit** — Dataverse caps results per request. The generated service `top` parameter defaults to 200; the Dataverse OData hard cap is 5,000 records per request. For larger datasets, use server-side filtering (`filter`) or server-side pagination with `maxPageSize` and continuation tokens — do not load thousands of records into client state.

---

## Full CRUD hook pattern

See `shared/templates/dataverse-crud-hook.ts` for the complete reusable hook with loading, error, create, update, delete, and refresh.

## Full page component pattern

See `shared/patterns/dataverse-page-pattern.md` for a full list + form page example.
