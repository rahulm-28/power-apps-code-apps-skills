// shared/templates/AgentChatPanel.tsx
// Copy to: src/components/AgentChatPanel.tsx
// Requires: @fluentui/react-components, @fluentui/react-icons
// Requires: src/services/agentService.ts (from shared/templates/agentService.ts)

import { useState, useRef, useEffect } from "react";
import {
  Button,
  Input,
  Spinner,
  Text,
  Card,
  Body1,
} from "@fluentui/react-components";
import { SendRegular, BotRegular } from "@fluentui/react-icons";
import { invokeAgent } from "../services/agentService";

interface Message {
  id: string;
  role: "user" | "agent";
  text: string;
}

export interface AgentChatPanelProps {
  /** Logical agent name from Copilot Studio → Channels → Web app */
  agentName: string;
  title?: string;
  placeholder?: string;
  /** Optional key-value context sent to the agent with every message */
  contextData?: Record<string, string>;
  welcomeMessage?: string;
  height?: number;
}

export function AgentChatPanel({
  agentName,
  title = "AI Assistant",
  placeholder = "Ask a question...",
  contextData,
  welcomeMessage = "Hello! How can I help you today?",
  height = 500,
}: AgentChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    { id: "welcome", role: "agent", text: welcomeMessage },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), role: "user", text },
    ]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await invokeAgent(agentName, text, contextData);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "agent",
          text: response.text,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "agent",
          text: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card
      style={{
        display: "flex",
        flexDirection: "column",
        height: `${height}px`,
        width: "100%",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "12px 16px",
          borderBottom: "1px solid #e0e0e0",
          flexShrink: 0,
        }}
      >
        <BotRegular fontSize={20} />
        <Text weight="semibold">{title}</Text>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "12px 16px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "80%",
            }}
          >
            <div
              style={{
                padding: "8px 12px",
                borderRadius: "12px",
                background: msg.role === "user" ? "#0078d4" : "#f3f3f3",
                color: msg.role === "user" ? "white" : "black",
              }}
            >
              <Body1>{msg.text}</Body1>
            </div>
          </div>
        ))}
        {isLoading && (
          <div style={{ alignSelf: "flex-start" }}>
            <Spinner size="tiny" label="Thinking..." />
          </div>
        )}
      </div>

      {/* Input */}
      <div
        style={{
          display: "flex",
          gap: "8px",
          padding: "12px 16px",
          borderTop: "1px solid #e0e0e0",
          flexShrink: 0,
        }}
      >
        <Input
          style={{ flex: 1 }}
          value={input}
          onChange={(_, d) => setInput(d.value)}
          placeholder={placeholder}
          onKeyDown={(e) => e.key === "Enter" && send()}
          disabled={isLoading}
        />
        <Button
          icon={<SendRegular />}
          appearance="primary"
          onClick={send}
          disabled={isLoading || !input.trim()}
        />
      </div>
    </Card>
  );
}
