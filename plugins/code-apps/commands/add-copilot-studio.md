# Command: /add-copilot-studio

Wire a published Copilot Studio agent into the Code App with a ready-to-use chat UI.

---

## Step 1 — Gather from user

1. **Agent name** — logical name from Copilot Studio → Channels → Web app (e.g. `cr3e1_customerSupportAgent`)
2. **Use case** — simple Q&A, context-aware assistant (passing user/record data), or background agent?
3. **UI placement** — sidebar panel, embedded section, or full-page chat?
4. **Welcome message** — optional custom greeting

Remind the user upfront:
> "Confirm the agent is published in Copilot Studio (Publish → Publish) before proceeding. Unpublished agents cannot be invoked."

---

## Step 2 — Add the Copilot Studio connector

```bash
pac connection list
# Look for: shared_microsoftcopilotstudio
```

If no connection exists, direct the user to:
> make.powerapps.com → Connections → + New connection → Microsoft Copilot Studio → Create

```bash
pac code add-data-source -a "shared_microsoftcopilotstudio" -c <connectionId>
```

Confirm `src/generated/services/CopilotStudioService.ts` was created.

---

## Step 3 — Copy and place the service wrapper

Copy `shared/templates/agentService.ts` to `src/services/agentService.ts`.

No changes needed unless the user wants to customise how context data is serialised.

---

## Step 4 — Copy and place the chat component

Copy `shared/templates/AgentChatPanel.tsx` to `src/components/AgentChatPanel.tsx`.

Adapt props defaults if the user specified a custom title or welcome message.

---

## Step 5 — Wire into a page

Create or update a page to use the component. Show the user this pattern:

```tsx
import { AgentChatPanel } from "../components/AgentChatPanel";
import { usePowerAppsContext } from "../hooks/usePowerAppsContext";

export function SupportPage() {
  const { context } = usePowerAppsContext();

  return (
    <div style={{ padding: "1rem", maxWidth: "680px" }}>
      <AgentChatPanel
        agentName="<agentName>"
        title="<title>"
        placeholder="Ask a question..."
        contextData={{ userId: context?.user.objectId ?? "" }}
        welcomeMessage="<welcomeMessage>"
      />
    </div>
  );
}
```

Replace `<agentName>`, `<title>`, and `<welcomeMessage>` with the user's values.

---

## Step 6 — Report to user

- Files placed: `src/services/agentService.ts`, `src/components/AgentChatPanel.tsx`
- Show the page import path and how to add it to the app
- Reminders:
  - Agent must be published before invoking
  - `notificationUrl: "https://notificationurlplaceholder"` is required by the API — leave as-is
  - Always use `ExecuteCopilotAsyncV2`, never `ExecuteCopilot`
  - Users will see a consent dialog for the connector on first run

---

## Error reference

| Error | Cause | Fix |
|---|---|---|
| "Agent not found" | Wrong name or unpublished | Verify in Channels → Web app, confirm published |
| `completed: false` | Agent timed out | Simplify agent topic logic in Copilot Studio |
| Empty `lastResponse` | Wrong endpoint used | Ensure `ExecuteCopilotAsyncV2` in `agentService.ts` |
| Consent error | Connection not authorised | Run app and allow the consent dialog |
