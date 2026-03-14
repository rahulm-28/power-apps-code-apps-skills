// shared/templates/TrackedErrorBoundary.tsx
// Copy to: src/components/TrackedErrorBoundary.tsx
// Requires: src/telemetry/appInsights.ts initialised before use

import { Component, type ReactNode, type ErrorInfo } from "react";
import { Text, Button } from "@fluentui/react-components";
import { trackException } from "../telemetry/appInsights";

interface Props {
  children: ReactNode;
  /** Message shown to the user when an error is caught */
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class TrackedErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    trackException(error, {
      componentStack: info.componentStack ?? "",
      location: window.location.href,
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "2rem", textAlign: "center" }}>
          <Text block>
            {this.props.fallbackMessage ??
              "Something went wrong. Please refresh the page."}
          </Text>
          <br />
          <Button onClick={() => window.location.reload()}>Reload</Button>
        </div>
      );
    }
    return this.props.children;
  }
}
