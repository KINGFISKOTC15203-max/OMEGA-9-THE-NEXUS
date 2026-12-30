"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Mic, MicOff, Radio, Send, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GuardianSpirit } from "@/data/guardian-spirits";

type ChatMessage = { id: number; role: "user" | "guardian"; text: string };

interface RttcChatProps {
  guardian: GuardianSpirit;
}

/** Written fallback used when the AI channel is unavailable. */
function buildReply(guardian: GuardianSpirit, message: string, turn: number): string {
  const lower = message.toLowerCase();
  if (/^(hi|hello|hey|greetings|yo)\b/.test(lower)) return guardian.greeting;
  if (/(who are you|your name|introduce yourself)/.test(lower)) {
    return `I am ${guardian.name}, ${guardian.archetype} — ${guardian.domain}. ${guardian.description}`;
  }
  if (/(prophecy|future|destiny|fate|reveal)/.test(lower)) return guardian.prophecy;
  return guardian.responses[turn % guardian.responses.length];
}

async function requestGuardianReply(
  guardian: GuardianSpirit,
  message: string,
  history: ChatMessage[]
): Promise<string> {
  const response = await fetch("/api/guardian-chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      guardianId: guardian.id,
      message,
      history: history
        .filter((entry) => entry.text.trim().length > 0)
        .slice(-8)
        .map((entry) => ({ role: entry.role, text: entry.text })),
    }),
  });
  if (!response.ok) throw new Error("Guardian channel unavailable");
  const data = await response.json();
  const reply = typeof data?.reply === "string" ? data.reply.trim() : "";
  if (!reply) throw new Error("Guardian returned an empty reflection");
  return reply;
}

/**
 * RTTC — Real-Time Voice Chat.
 * Live speech-to-text input (Web Speech API) + streamed text replies spoken
 * aloud through the device's speech engine. Everything runs in the browser.
 */
export default function RttcChat({ guardian }: RttcChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speechReady, setSpeechReady] = useState(false);
  const [recognitionReady, setRecognitionReady] = useState(false);
  const [status, setStatus] = useState("Channel open");
  // Ring 2 boundary: local written replies by default, live AI only when the
  // server-side model channel answers.
  const [replyMode, setReplyMode] = useState<"live" | "local" | null>(null);

  const nextId = useRef(1);
  const turnRef = useRef(0);
  const requestRef = useRef(0);
  const messagesRef = useRef<ChatMessage[]>([]);
  const streamTimer = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const sendRef = useRef<(text: string) => void>(() => {});
  const voiceEnabledRef = useRef(true);
  const endRef = useRef<HTMLDivElement | null>(null);

  // Reset the conversation whenever a different guardian is selected.
  useEffect(() => {
    if (streamTimer.current) {
      window.clearTimeout(streamTimer.current);
      streamTimer.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    turnRef.current = 0;
    requestRef.current++;
    setMessages([{ id: nextId.current++, role: "guardian", text: guardian.greeting }]);
    setInput("");
    setIsStreaming(false);
    setIsListening(false);
    setStatus("Channel open");
  }, [guardian]);

  // Feature detection (browser-only APIs).
  useEffect(() => {
    setSpeechReady(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!voiceEnabledRef.current) return;
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = guardian.voice.pitch;
      utterance.rate = guardian.voice.rate;
      utterance.onstart = () => setStatus("Speaking…");
      utterance.onend = () => setStatus("Channel open");
      utterance.onerror = () => setStatus("Channel open");
      window.speechSynthesis.speak(utterance);
    },
    [guardian]
  );

  const sendMessage = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text) return;

      if (streamTimer.current) {
        window.clearTimeout(streamTimer.current);
        streamTimer.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      const history = messagesRef.current;
      const requestId = ++requestRef.current;

      setMessages((prev) => [...prev, { id: nextId.current++, role: "user", text }]);
      setInput("");
      setIsStreaming(true);
      setStatus("Channeling…");

      const replyId = nextId.current++;
      setMessages((prev) => [...prev, { id: replyId, role: "guardian", text: "" }]);

      let reply: string;
      let mode: "live" | "local";
      try {
        reply = await requestGuardianReply(guardian, text, history);
        mode = "live";
      } catch {
        // The AI channel is unavailable — fall back to the guardian's written voice.
        reply = buildReply(guardian, text, turnRef.current);
        mode = "local";
      }
      // A newer message or a guardian switch supersedes this reply.
      if (requestId !== requestRef.current) return;
      turnRef.current += 1;
      setReplyMode(mode);

      let visible = 0;
      const step = Math.max(2, Math.ceil(reply.length / 55));
      const tick = () => {
        visible = Math.min(reply.length, visible + step);
        const partial = reply.slice(0, visible);
        setMessages((prev) =>
          prev.map((message) =>
            message.id === replyId ? { ...message, text: partial } : message
          )
        );
        if (visible < reply.length) {
          streamTimer.current = window.setTimeout(tick, 22);
        } else {
          setIsStreaming(false);
          setStatus("Channel open");
          speak(reply);
        }
      };
      streamTimer.current = window.setTimeout(tick, 220);
    },
    [guardian, speak]
  );

  sendRef.current = sendMessage;

  // Live speech recognition setup.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) return;

    setRecognitionReady(true);
    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript);
      if (event.results[event.results.length - 1].isFinal) {
        setInput("");
        sendRef.current(transcript);
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      setStatus("Channel open");
    };
    recognition.onend = () => {
      setIsListening(false);
      setStatus((prev) => (prev === "Listening…" ? "Channel open" : prev));
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.abort();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
    };
  }, []);

  // Clean up timers and speech on unmount.
  useEffect(() => {
    return () => {
      if (streamTimer.current) window.clearTimeout(streamTimer.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    messagesRef.current = messages;
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  const toggleListening = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    if (isListening) {
      try {
        recognition.stop();
      } catch {
        /* ignore */
      }
      setIsListening(false);
      return;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    try {
      recognition.start();
      setIsListening(true);
      setStatus("Listening…");
    } catch {
      setIsListening(false);
    }
  };

  const toggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    voiceEnabledRef.current = next;
    if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setStatus("Channel open");
    }
  };

  const busy = isListening || isStreaming;

  return (
    <Card className="shadow-xl" style={{ borderColor: `${guardian.color}55` }}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="relative flex h-10 w-10 items-center justify-center rounded-full"
              style={{
                backgroundColor: `${guardian.color}22`,
                border: `1px solid ${guardian.color}66`,
              }}
            >
              <Radio className="h-5 w-5" style={{ color: guardian.color }} />
              {busy && (
                <span
                  className="absolute inset-0 animate-ping rounded-full"
                  style={{ backgroundColor: `${guardian.color}33` }}
                />
              )}
            </div>
            <div>
              <CardTitle className="text-lg">RTTC · Real-Time Voice Chat</CardTitle>
              <CardDescription>
                Speak or type to {guardian.name}. Replies stream live and are voiced aloud.
              </CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleVoice}
            aria-label={voiceEnabled ? "Mute voice response" : "Enable voice response"}
            title={voiceEnabled ? "Voice response on" : "Voice response off"}
          >
            {voiceEnabled ? (
              <Volume2 className="h-5 w-5" style={{ color: guardian.color }} />
            ) : (
              <VolumeX className="h-5 w-5 text-muted-foreground" />
            )}
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="relative flex h-2 w-2">
            <span
              className={cn(
                "absolute inline-flex h-full w-full rounded-full opacity-75",
                busy && "animate-ping"
              )}
              style={{ backgroundColor: guardian.color }}
            />
            <span
              className="relative inline-flex h-2 w-2 rounded-full"
              style={{ backgroundColor: guardian.color }}
            />
          </span>
          <span>{status}</span>
          {replyMode === "live" && <span>· live AI channel</span>}
          {replyMode === "local" && <span>· local demo replies</span>}
          {!speechReady && <span>· voice output unavailable in this browser</span>}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <ScrollArea className="h-[340px] rounded-lg border border-border/60 bg-background/40 p-3">
          <div className="space-y-3 pr-2">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  )}
                  style={
                    message.role === "guardian"
                      ? { border: `1px solid ${guardian.color}44` }
                      : undefined
                  }
                >
                  {message.role === "guardian" && (
                    <div
                      className="mb-1 text-[10px] font-semibold uppercase tracking-wider"
                      style={{ color: guardian.color }}
                    >
                      {guardian.name}
                    </div>
                  )}
                  {message.text || "…"}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
        </ScrollArea>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2"
        >
          <Input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={`Speak to ${guardian.name}…`}
            className="flex-1"
            aria-label={`Message ${guardian.name}`}
          />
          <Button
            type="button"
            size="icon"
            variant={isListening ? "default" : "outline"}
            onClick={toggleListening}
            disabled={!recognitionReady}
            title={
              recognitionReady
                ? isListening
                  ? "Stop listening"
                  : "Speak your message"
                : "Voice input is not supported in this browser"
            }
            aria-label={isListening ? "Stop listening" : "Start voice input"}
            style={
              isListening ? { backgroundColor: guardian.color, color: "#090912" } : undefined
            }
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
          <Button type="submit" size="icon" disabled={!input.trim()} aria-label="Send message">
            {isStreaming ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          {recognitionReady
            ? "Microphone input is transcribed live in your browser."
            : "Microphone input isn't supported here — type your message instead."}{" "}
          Voice responses use your device's speech engine; no audio leaves your browser.
        </p>
      </CardContent>
    </Card>
  );
}
