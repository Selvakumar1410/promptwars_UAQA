"use client";

import { FormEvent, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { getErrorMessage } from "@/lib/errors";
import type { AirQualitySnapshot, ChatMessage, HouseholdProfile } from "@/lib/types";

interface AssistantChatTabProps {
  airQuality: AirQualitySnapshot | null;
  profile: HouseholdProfile;
}

const SAMPLE_QUESTIONS = [
  "Is it safe for kids to play outside at 5 PM?",
  "When should I open windows today?",
  "Which commute swap cuts exposure most?",
  "Low-cost indoor hacks without a purifier?",
];

/** Grounded follow-up Q&A interface scoped to the active city telemetry and household profile. */
export function AssistantChatTab({ airQuality, profile }: AssistantChatTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  async function submitQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || !airQuality || isSending) return;

    setChatError(null);
    const userMsg: ChatMessage = { role: "user", content: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setIsSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          airQuality,
          profile,
          message: trimmed,
          history: messages.slice(-6),
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        timestampIst?: string;
        error?: string;
      };
      if (!res.ok || !data.reply) {
        throw new Error(data.error ?? "Unable to answer right now");
      }
      setMessages([
        ...nextHistory,
        { role: "assistant", content: data.reply, timestampIst: data.timestampIst },
      ]);
    } catch (err) {
      setChatError(getErrorMessage(err, "Could not send message"));
    } finally {
      setIsSending(false);
    }
  }

  function handleChatSubmit(event: FormEvent) {
    event.preventDefault();
    void submitQuestion(input);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" aria-label="Sample questions">
        {SAMPLE_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={!airQuality || isSending}
            onClick={() => void submitQuestion(q)}
            className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs text-stone-800 hover:bg-stone-100 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {messages.length > 0 ? (
        <div
          aria-live="polite"
          className="max-h-72 space-y-2.5 overflow-y-auto rounded-xl border border-stone-200 bg-stone-50/70 p-3"
        >
          {messages.map((msg, idx) => (
            <div
              key={`${msg.role}-${idx}`}
              className={`rounded-xl px-3.5 py-2.5 text-sm whitespace-pre-line ${
                msg.role === "user"
                  ? "ml-8 bg-stone-900 text-white"
                  : "mr-4 border border-stone-200 bg-white text-stone-900"
              }`}
            >
              {msg.content}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-stone-300 p-6 text-center text-xs text-stone-600">
          Ask anything about outdoor timing, school travel, masks, or indoor air care for{" "}
          {airQuality?.locationLabel ?? "your city"}.
        </div>
      )}

      {chatError && (
        <p role="alert" className="text-xs text-stone-900 bg-stone-100 rounded-lg px-3 py-2">
          {chatError}
        </p>
      )}

      <form onSubmit={handleChatSubmit} className="flex gap-2">
        <label htmlFor="ai-space-chat-input" className="sr-only">
          Ask a question
        </label>
        <input
          id="ai-space-chat-input"
          type="text"
          maxLength={500}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={!airQuality || isSending}
          placeholder="Ask a question..."
          className="flex-1 rounded-xl border border-stone-300 bg-stone-50/60 px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-stone-700 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={!airQuality || isSending || input.trim().length < 2}
          className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800 disabled:opacity-50"
        >
          {isSending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Send
        </button>
      </form>
    </div>
  );
}

