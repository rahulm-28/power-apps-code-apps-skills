# Command: /setup-dataverse

Connect one or more Dataverse tables to the Code App and generate a typed data layer.

---

## Step 1 — Gather from user

1. **Which tables?** — logical names (e.g. `contact`, `cr123_leaverequest`)
   - If the user describes the app, infer likely tables and confirm
   - Logical names are lowercase with underscores and a publisher prefix for custom tables
2. **Operations needed** — read-only or full CRUD?
3. **Related tables** — do any tables need to be fetched together?

---

## Step 2 — Verify auth and environment

```bash
pac env who
```

Confirm the correct environment. If not:
```bash
pac env select --environment <n>
```

---

## Step 3 — Add each table

Run separately for each table — do not chain:

```bash
pac code add-data-source -a dataverse -t <tableName>
```

Wait for each to complete. Check that these files appeared:
```
src/generated/models/<TableName>Model.ts
src/generated/services/<TableName>Service.ts
```

---

## Step 4 — Generate typed data hook for each table

For each table, create `src/hooks/use<TableName>.ts` by adapting the template:

1. Read `shared/templates/dataverse-crud-hook.ts`
2. Replace all placeholder tokens with the table's actual values:
   - `<TableService>` → e.g. `Cr123LeaverequestService`
   - `<TableModel>` → e.g. `Cr123Leaverequest`
   - `<TableName>` → e.g. `LeaveRequest`
   - `<selectFields>` → columns the app needs
   - `<filterClause>` → e.g. `"statecode eq 0"` or remove for no filter
   - `<orderByField>` → e.g. `"createdon desc"`
3. If read-only, remove `create`, `update`, and `remove` methods

---

## Step 5 — Generate page and form components

For each table the user wants to display, follow `shared/patterns/dataverse-page-pattern.md`:

1. Create `src/pages/<TableName>Page.tsx` (list view with DataGrid)
2. Create `src/components/<TableName>Form.tsx` (create/edit drawer)
3. Replace all pattern tokens with actual field names and labels from the generated model

Ask the user which fields to show in the list and which to include in the form, if not obvious from their description.

---

## Step 6 — Wire pages into App routing

If multiple pages exist, add routing. For a simple multi-page app without a router:

```tsx
// src/App.tsx — add a tab or nav bar pointing to each page
import { TabList, Tab } from "@fluentui/react-components";
```

Or recommend installing `react-router-dom` for more complex navigation.

---

## Step 7 — Report to user

- List each table added and files generated
- Show the hook import path and a one-line usage snippet
- Remind: do not edit `src/generated/` files
- Remind: many-to-many relationships are not officially supported — use junction entity with 1:N
- Next: run `npm run dev` to test, then `/deploy-code-app` when ready
