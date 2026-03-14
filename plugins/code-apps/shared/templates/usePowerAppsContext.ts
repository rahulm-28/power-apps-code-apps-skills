// shared/templates/usePowerAppsContext.ts
// Copy to: src/hooks/usePowerAppsContext.ts
// Do not modify the import path — @microsoft/power-apps/app is correct for Code Apps

import { useState, useEffect } from "react";
import { getContext } from "@microsoft/power-apps/app";
import type { IContext } from "@microsoft/power-apps/app";

export interface PowerAppsContextState {
  context: IContext | null;
  isLoading: boolean;
  error: Error | null;
}

export function usePowerAppsContext(): PowerAppsContextState {
  const [context, setContext] = useState<IContext | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    getContext()
      .then(setContext)
      .catch((err) =>
        setError(err instanceof Error ? err : new Error(String(err)))
      )
      .finally(() => setIsLoading(false));
  }, []);

  return { context, isLoading, error };
}
