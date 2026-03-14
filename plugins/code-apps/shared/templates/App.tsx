// shared/templates/App.tsx
// Copy to: src/App.tsx
// Requires: @fluentui/react-components installed
// Replace HomePage import with your actual entry page

import {
  FluentProvider,
  webLightTheme,
  Spinner,
  Text,
} from "@fluentui/react-components";
import { usePowerAppsContext } from "./hooks/usePowerAppsContext";
import { HomePage } from "./pages/HomePage";

export default function App() {
  const { context, isLoading, error } = usePowerAppsContext();

  if (isLoading) {
    return (
      <FluentProvider theme={webLightTheme}>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
          }}
        >
          <Spinner label="Loading..." />
        </div>
      </FluentProvider>
    );
  }

  if (error) {
    return (
      <FluentProvider theme={webLightTheme}>
        <div style={{ padding: "2rem" }}>
          <Text>Failed to load app context: {error.message}</Text>
        </div>
      </FluentProvider>
    );
  }

  return (
    <FluentProvider theme={webLightTheme}>
      <HomePage context={context!} />
    </FluentProvider>
  );
}
