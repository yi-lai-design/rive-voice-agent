"use client";

import { useEffect, useRef, useState } from "react";
import { ConversationProvider, useConversation, useConversationStatus } from "@elevenlabs/react";
import dynamic from "next/dynamic";
import { Orb, type AgentState } from "@/components/elevenlabs-ui/orb";
import { ConversationBar } from "@/components/elevenlabs-ui/conversation-bar";
import { LiveWaveform } from "@/components/elevenlabs-ui/live-waveform";
import { ShimmeringText } from "@/components/elevenlabs-ui/shimmering-text";
import { RivePlaceholder } from "@/components/rive-placeholder";

const RiveCanvas = dynamic(
  () => import("@/components/rive-canvas").then((m) => ({ default: m.RiveCanvas })),
  { ssr: false }
);

const AGENT_ID = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID ?? "";
const RIVE_SRC = process.env.NEXT_PUBLIC_RIVE_FILE_URL ?? "";

interface Message {
  role: "user" | "assistant";
  content: string;
}

function statusToAgentState(status: string): AgentState {
  if (status === "connected") return "listening";
  if (status === "connecting") return "thinking";
  return null;
}

function AgentCore() {
  const { status } = useConversationStatus();
  const [messages, setMessages] = useState<Message[]>([]);
  const [agentState, setAgentState] = useState<AgentState>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useConversation({
    onConnect: () => {
      setMessages([]);
      setAgentState("listening");
    },
    onDisconnect: () => setAgentState(null),
    onMessage: (msg) => {
      if (!msg.message) return;
      const role = msg.source === "user" ? "user" : "assistant";
      if (role === "assistant") setAgentState("talking");
      else setAgentState("listening");
      setMessages((prev) => [...prev, { role, content: msg.message! }]);
    },
  });

  useEffect(() => {
    if (status !== "connected") setAgentState(statusToAgentState(status));
  }, [status]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const isConnected = status === "connected";
  const isConnecting = status === "connecting";

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-background">
      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold tracking-tight text-foreground">
            rive-voice-agent
          </span>
          <span className="rounded-full border border-border/50 bg-muted/50 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            GPU Canvas × ElevenLabs
          </span>
        </div>
        <a
          href="https://github.com/yi-lai-design/rive-voice-agent"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          GitHub →
        </a>
      </header>

      {/* Rive canvas — fills remaining space */}
      <div className="relative flex-1 overflow-hidden">
        {RIVE_SRC ? (
          <RiveCanvas src={RIVE_SRC} className="h-full w-full" />
        ) : (
          <RivePlaceholder />
        )}

        {/* Overlay: status badge */}
        {(isConnected || isConnecting) && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2">
            <div className="flex items-center gap-2 rounded-full border border-border/40 bg-background/70 px-3 py-1.5 backdrop-blur-sm">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isConnecting
                    ? "animate-pulse bg-yellow-400"
                    : agentState === "talking"
                      ? "animate-pulse bg-green-400"
                      : "bg-blue-400"
                }`}
              />
              <span className="text-[11px] font-medium text-foreground/80">
                {isConnecting
                  ? "Connecting…"
                  : agentState === "talking"
                    ? "Agent speaking"
                    : "Listening"}
              </span>
            </div>
          </div>
        )}

        {/* Transcript messages — floating overlay */}
        {messages.length > 0 && (
          <div className="absolute right-4 bottom-4 left-4 max-h-48 overflow-y-auto rounded-xl border border-border/30 bg-background/70 p-3 backdrop-blur-sm">
            <div className="flex flex-col gap-1.5">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <span
                    className={`max-w-[75%] rounded-lg px-3 py-1.5 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {msg.content}
                  </span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}
      </div>

      {/* Bottom panel: Orb + Waveform + ConversationBar */}
      <div className="relative z-10 border-t border-border/30 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto max-w-2xl px-4 pb-4">
          {/* Orb + waveform row */}
          <div className="flex items-center gap-4 py-3">
            <div className="h-14 w-14 flex-shrink-0">
              <Orb
                agentState={agentState}
                colors={["#6366f1", "#818cf8"]}
                className="h-full w-full"
              />
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <div className="text-xs font-medium text-foreground/60">
                {agentState === null && !isConnecting && (
                  <ShimmeringText text="Tap the phone to start a conversation" />
                )}
                {isConnecting && <ShimmeringText text="Connecting to agent…" />}
                {isConnected && agentState !== null && (
                  <span>
                    {agentState === "listening" ? "Speak now" : agentState === "talking" ? "Agent responding" : "Processing…"}
                  </span>
                )}
              </div>
              <LiveWaveform
                active={isConnected}
                processing={isConnecting}
                barWidth={2}
                barGap={1}
                barRadius={2}
                height={28}
                sensitivity={2}
                mode="static"
                fadeEdges
              />
            </div>
          </div>

          {/* ConversationBar */}
          {AGENT_ID ? (
            <ConversationBar agentId={AGENT_ID} className="w-full px-0" />
          ) : (
            <div className="flex w-full items-center justify-between rounded-xl border border-border/30 bg-muted/30 px-4 py-3">
              <span className="text-xs text-muted-foreground/60">Voice agent</span>
              <button
                disabled
                className="flex items-center gap-2 rounded-full bg-muted/50 px-4 py-1.5 text-xs text-muted-foreground/50 cursor-not-allowed"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30" />
                Not connected
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function VoiceAgentShowcase() {
  return (
    <ConversationProvider>
      <AgentCore />
    </ConversationProvider>
  );
}
