# Pattern: Dataverse List + Form Page

This pattern is referenced by `/setup-dataverse` and `/scaffold-code-app`. Use it as the basis for any page that lists Dataverse records and allows creating or editing them.

---

## Structure

```
src/pages/<TableName>Page.tsx       ← page component (list view)
src/components/<TableName>Form.tsx  ← create/edit form (panel or dialog)
src/hooks/use<TableName>.ts         ← data hook (from shared/templates/dataverse-crud-hook.ts)
```

---

## Page component skeleton

```tsx
// src/pages/<TableName>Page.tsx
import { useState } from "react";
import {
  Button, Spinner, Text, Title2,
  DataGrid, DataGridHeader, DataGridHeaderCell,
  DataGridBody, DataGridRow, DataGridCell,
  TableColumnDefinition, createTableColumn,
} from "@fluentui/react-components";
import { AddRegular } from "@fluentui/react-icons";
import { use<TableName> } from "../hooks/use<TableName>";
import { <TableName>Form } from "../components/<TableName>Form";
import type { <TableName>Record } from "../hooks/use<TableName>";

export function <TableName>Page() {
  const { items, isLoading, isSaving, error, create, update, remove } = use<TableName>();
  const [selected, setSelected] = useState<<TableName>Record | null>(null);
  const [showForm, setShowForm] = useState(false);

  const columns: TableColumnDefinition<<TableName>Record>[] = [
    createTableColumn({ columnId: "<field1>", renderHeaderCell: () => "<Label 1>",
      renderCell: (row) => row.<field1> }),
    createTableColumn({ columnId: "<field2>", renderHeaderCell: () => "<Label 2>",
      renderCell: (row) => row.<field2> }),
    createTableColumn({ columnId: "actions", renderHeaderCell: () => "",
      renderCell: (row) => (
        <Button size="small" onClick={() => { setSelected(row); setShowForm(true); }}>
          Edit
        </Button>
      ),
    }),
  ];

  if (isLoading) return <Spinner label="Loading..." />;
  if (error) return <Text>Error: {error.message}</Text>;

  return (
    <div style={{ padding: "1.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
        <Title2><TableName> ({items.length})</Title2>
        <Button icon={<AddRegular />} appearance="primary"
          onClick={() => { setSelected(null); setShowForm(true); }}>
          New
        </Button>
      </div>

      <DataGrid items={items} columns={columns} getRowId={(r) => r.id}>
        <DataGridHeader>
          <DataGridRow>{({ renderHeaderCell }) => <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>}</DataGridRow>
        </DataGridHeader>
        <DataGridBody<TableName>Record>
          {({ item, rowId }) => (
            <DataGridRow<TableName>Record key={rowId}>
              {({ renderCell }) => <DataGridCell>{renderCell(item)}</DataGridCell>}
            </DataGridRow>
          )}
        </DataGridBody>
      </DataGrid>

      {showForm && (
        <<TableName>Form
          record={selected}
          isSaving={isSaving}
          onSave={async (data) => {
            if (selected) await update(selected.id, data);
            else await create(data);
            setShowForm(false);
          }}
          onDelete={selected ? async () => { await remove(selected.id); setShowForm(false); } : undefined}
          onDismiss={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
```

---

## Form component skeleton

```tsx
// src/components/<TableName>Form.tsx
import { useState } from "react";
import { Button, Field, Input, DrawerBody, DrawerHeader,
  DrawerHeaderTitle, OverlayDrawer } from "@fluentui/react-components";
import { DismissRegular, DeleteRegular } from "@fluentui/react-icons";
import type { <TableName>Record } from "../hooks/use<TableName>";

interface <TableName>FormProps {
  record: <TableName>Record | null;   // null = create, non-null = edit
  isSaving: boolean;
  onSave: (data: Partial<<TableName>Record>) => Promise<void>;
  onDelete?: () => Promise<void>;
  onDismiss: () => void;
}

export function <TableName>Form({ record, isSaving, onSave, onDelete, onDismiss }: <TableName>FormProps) {
  const [<field1>, set<Field1>] = useState(record?.<field1> ?? "");
  // add more fields here

  const handleSave = async () => {
    await onSave({ <field1> /*, other fields */ });
  };

  return (
    <OverlayDrawer open position="end" onOpenChange={(_, { open }) => !open && onDismiss()}>
      <DrawerHeader>
        <DrawerHeaderTitle
          action={<Button icon={<DismissRegular />} appearance="subtle" onClick={onDismiss} />}
        >
          {record ? "Edit <TableName>" : "New <TableName>"}
        </DrawerHeaderTitle>
      </DrawerHeader>
      <DrawerBody>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", paddingTop: "1rem" }}>
          <Field label="<Label 1>" required>
            <Input value={<field1>} onChange={(_, d) => set<Field1>(d.value)} disabled={isSaving} />
          </Field>
          {/* add more fields here */}

          <div style={{ display: "flex", gap: "8px", marginTop: "1rem" }}>
            <Button appearance="primary" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </Button>
            <Button onClick={onDismiss} disabled={isSaving}>Cancel</Button>
            {onDelete && (
              <Button icon={<DeleteRegular />} appearance="subtle"
                onClick={onDelete} disabled={isSaving} style={{ marginLeft: "auto" }}>
                Delete
              </Button>
            )}
          </div>
        </div>
      </DrawerBody>
    </OverlayDrawer>
  );
}
```

---

## Notes for the agent

When generating from this pattern:
- Replace all `<TableName>`, `<field1>`, `<Label 1>` etc. with values from the user's actual table
- The `columns` array should reflect the actual fields the user wants visible
- The `Field`/`Input` elements in the form should match the actual editable columns
- For lookup fields, use a `Combobox` or `Dropdown` populated from the related table
- For date fields, use a `DatePicker` from `@fluentui/react-datepicker-compat`
- For choice/option set fields, use a `Dropdown` with options from the model's enum
