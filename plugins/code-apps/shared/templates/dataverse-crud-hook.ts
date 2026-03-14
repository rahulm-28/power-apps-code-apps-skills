// shared/templates/dataverse-crud-hook.ts
//
// USAGE — copy this file to src/hooks/use<TableName>.ts and replace:
//   - <TableName>       → your table display name (e.g. LeaveRequest)
//   - <TableService>    → generated service class (e.g. Cr123LeaverequestService)
//   - <TableModel>      → generated model type (e.g. Cr123Leaverequest)
//   - <filterClause>    → your default OData filter (or remove the filter line)
//   - <selectFields>    → columns to fetch (e.g. ["cr123_name", "cr123_status"])
//   - <orderByField>    → sort column (e.g. "createdon desc")
//
// The generated service class and model live in src/generated/ — do not edit them.

import { useState, useEffect, useCallback } from "react";
import { <TableService> } from "../generated/services/<TableService>";
import type { <TableModel> } from "../generated/models/<TableModel>Model";

export interface <TableName>Record extends <TableModel> {
  id: string;
}

export interface Use<TableName>Options {
  filter?: string;
  top?: number;       // max records per page — default 200, Dataverse hard limit is 5000
  autoLoad?: boolean;
}

export function use<TableName>({ filter, top = 200, autoLoad = true }: Use<TableName>Options = {}) {
  const [items, setItems] = useState<<TableName>Record[]>([]);
  const [isLoading, setIsLoading] = useState(autoLoad);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await <TableService>.getAll({
        select: [<selectFields>],
        filter: filter ?? "<filterClause>",
        orderBy: "<orderByField>",
        top,  // default 200 — pass a lower value for large tables, max 5000
      });
      setItems(result.data as <TableName>Record[]);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [filter, top]);

  useEffect(() => {
    if (autoLoad) load();
  }, [load, autoLoad]);

  const create = async (data: Partial<<TableModel>>): Promise<string> => {
    setIsSaving(true);
    setError(null);
    try {
      const result = await <TableService>.create(data);
      await load();
      return result.data.id;
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      setError(e);
      throw e;
    } finally {
      setIsSaving(false);
    }
  };

  const update = async (id: string, data: Partial<<TableModel>>) => {
    setIsSaving(true);
    setError(null);
    try {
      await <TableService>.update(id, data);
      await load();
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      setError(e);
      throw e;
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async (id: string) => {
    setIsSaving(true);
    setError(null);
    try {
      await <TableService>.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      setError(e);
      throw e;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    items,
    isLoading,
    isSaving,
    error,
    create,
    update,
    remove,
    refresh: load,
  };
}
