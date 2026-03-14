# Skill: Copilot Studio Integration

## How it works

Code Apps invoke published Copilot Studio agents via the Microsoft Copilot Studio connector. The agent receives a message string, processes it, and returns a response. All communication is synchronous from the Code App's perspective.

---

## Prerequisites

1. Agent must be **published** in Copilot Studio before it can be invoked
2. A Microsoft Copilot Studio **connection** must exist in the environment
3. The connection must be added via `pac code add-data-source`

---

## Adding the connector

```bash
# Find existing connection
pac connection list
# Look for API ID: /providers/Microsoft.PowerApps/apis/shared_microsoftcopilotstudio

# Add to app
pac code add-data-source -a "shared_microsoftcopilotstudio" -c <connectionId>
```

Generates: `src/generated/services/CopilotStudioService.ts`

---

## Getting the agent name

In Copilot Studio → **Channels** → **Web app** → view connection string.
The agent name looks like: `cr3e1_customerSupportAgent`

---

## Invocation — critical rule

Always use `ExecuteCopilotAsyncV2`. Never use `ExecuteCopilot`.

| Method | Behaviour |
|---|---|
| `ExecuteCopilot` (`/execute`) | ❌ Fire-and-forget. Returns ConversationId only, not the response. |
| `ExecuteCopilotAsyncV2` (`/proactivecopilot/executeAsyncV2`) | ✅ Synchronous. Returns completed response. |

```typescript
import { CopilotStudioService } from "./generated/services/CopilotStudioService";

const response = await CopilotStudioService.ExecuteCopilotAsyncV2({
  message: "What is the status of order #12345?",
  notificationUrl: "https://notificationurlplaceholder",  // required by API, use this placeholder
  agentName: "cr3e1_customerSupportAgent"
});

if (response.data.completed) {
  const text = response.data.lastResponse;
}
```

---

## Response shape

```typescript
response.data.completed          // boolean — true if agent finished
response.data.lastResponse       // string — agent's final text response
response.data.responses          // string[] — all response messages
response.data.conversationId     // string — for multi-turn if needed
```

If the agent returns structured JSON, parse `response.data.responses[0]`:

```typescript
try {
  const parsed = JSON.parse(response.data.responses[0]);
  // use parsed.someField
} catch {
  // plain text — use response.data.lastResponse
}
```

---

## Passing context to the agent

Send structured data as a JSON string in the `message` field:

```typescript
const response = await CopilotStudioService.ExecuteCopilotAsyncV2({
  message: JSON.stringify({
    query: "summarise latest activity",
    userId: ctx.user.objectId,
    department: "Engineering"
  }),
  notificationUrl: "https://notificationurlplaceholder",
  agentName: "cr3e1_dataAnalyzer"
});
```

The agent topic must be designed to parse this format.

---

## Common errors

| Error | Cause | Fix |
|---|---|---|
| "Agent not found" | Wrong name or unpublished | Verify in Channels → Web app |
| "completed: false" | Agent timed out | Simplify agent topic logic |
| Empty `lastResponse` | Using wrong endpoint | Switch to `ExecuteCopilotAsyncV2` |
| Connection not authorised | Consent not given | Run app and allow consent dialog |

---

## Full implementation

See `shared/templates/AgentChatPanel.tsx` for the complete ready-to-use chat component.
See `shared/templates/agentService.ts` for the service wrapper with error handling and JSON parsing.
