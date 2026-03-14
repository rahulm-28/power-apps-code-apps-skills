// shared/templates/agentService.ts
// Copy to: src/services/agentService.ts
// Requires: Copilot Studio connector added via:
//   pac code add-data-source -a "shared_microsoftcopilotstudio" -c <connectionId>

import { CopilotStudioService } from "../generated/services/CopilotStudioService";

export interface AgentResponse {
  text: string;
  isCompleted: boolean;
  rawData?: unknown;
}

/**
 * Invokes a published Copilot Studio agent and returns its response.
 *
 * @param agentName  - Logical name from Copilot Studio → Channels → Web app
 * @param message    - Plain text message or JSON string for structured payloads
 * @param context    - Optional key-value pairs merged into the message payload
 */
export async function invokeAgent(
  agentName: string,
  message: string,
  context?: Record<string, string>
): Promise<AgentResponse> {
  const payload = context
    ? JSON.stringify({ message, ...context })
    : message;

  const response = await CopilotStudioService.ExecuteCopilotAsyncV2({
    message: payload,
    notificationUrl: "https://notificationurlplaceholder",
    agentName,
  });

  if (!response.data.completed) {
    return {
      text: "The assistant did not complete the request. Please try again.",
      isCompleted: false,
    };
  }

  let text = response.data.lastResponse ?? "";
  let rawData: unknown = undefined;

  // Attempt to parse structured JSON response
  if (response.data.responses?.length > 0) {
    try {
      rawData = JSON.parse(response.data.responses[0]);
      if (
        typeof rawData === "object" &&
        rawData !== null &&
        "message" in rawData
      ) {
        text = (rawData as { message: string }).message;
      }
    } catch {
      // Plain text — use lastResponse as-is
      text = response.data.responses[0] ?? text;
    }
  }

  return { text, isCompleted: true, rawData };
}
