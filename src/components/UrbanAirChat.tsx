"use client";

import { FormEvent, useState } from "react";
import { Loader2, MessageSquare, Send } from "lucide-react";
import type { AirQualitySnapshot, ChatMessage, HouseholdProfile } from "@/lib/types";

interface UrbanAirChatProps {
  airQuality: AirQualitySnapshot | null;
  profile: HouseholdProfile;
}

const SAMPLE_QUESTIONS = [
  "Is it safe for kids to play outdoors around 5 PM today?",
  "When should I open windows to air out the kitchen?",
  "Which commute swap reduces my PM2.5 exposure most?",
  "Low-cost indoor hacks if I don't own a HEPA purifier?",
];

export function UrbanAirChat({ airQuality, profile }: UrbanAirChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || !airQuality || isSending) {
      return;
    }

    setError(null);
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
        throw new Error(data.error ?? "Failed to get response");
      }

      setMessages([
        ...nextHistory,
        {
          role: "assistant",
          content: data.reply,
          timestampIst: data.timestampIst,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach AI assistant");
    } finally {
      setIsSending(false);
    }
  }

  function handleFormSubmit(event: FormEvent) {
    event.preventDefault();
    void submitQuestion(input);
  }

  return (
    <section
      aria-labelledby="chat-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
    >
      <div>
        <h2 id="chat-heading" className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-sky-600" aria-hidden="true" />
          Ask VayuMitra Copilot
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Answers are grounded in{" "}
          {airQuality ? `${airQuality.locationLabel}'s live NAQI ${airQuality.naqi.index}` : "your live AQI"}{" "}
          and household profile.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5" aria-label="Sample questions">
        {SAMPLE_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={!airQuality || isSending}
            onClick={() => void submitQuestion(q)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-700 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-900 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {messages.length > 0 && (
        <div
          aria-live="polite"
          className="max-h-72 space-y-2.5 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-3"
        >
          {messages.map((msg, idx) => (
            <div
              key={`${msg.role}-${idx}`}
              className={`rounded-xl px-3.5 py-2.5 text-sm whitespace-pre-line ${
                msg.role === "user"
                  ? "ml-8 bg-slate-900 text-white"
                  : "mr-4 border border-slate-200 bg-white text-slate-800"
              }`}
            >
              <div>{msg.content}</div>
              {msg.timestampIst && (
                <div className="mt-1 text-[10px] text-slate-400">{msg.timestampIst} IST</div>
              )}
            </div>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-rose-800 bg-rose-50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <form onSubmit={handleFormSubmit} className="flex gap-2">
        <label htmlFor="copilot-input" className="sr-only">
          Ask a question about today&apos;s air quality and routine
        </label>
        <input
          id="copilot-input"
          type="text"
          maxLength={500}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={!airQuality || isSending}
          placeholder="Ask about school commute, purifiers, outdoor exercise, or masks..."
          className="flex-1 rounded-xl border border-slate-300 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-sky-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600/20 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!airQuality || isSending || input.trim().length < 2}
          aria-label="Send question"
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:opacity-50"
        >
          {isSending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          Ask
        </button>
      </form>
    </section>
  );
}

