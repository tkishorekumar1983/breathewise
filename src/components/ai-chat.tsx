import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import ReactMarkdown from "react-markdown";
import { Sparkles, Send, Mic, Volume2, LoaderCircle, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { askAssistant } from "@/lib/chat.functions";
import { readingLabel, type Activity, type AirReading, type Sensitivity } from "@/lib/air-quality";
import type { Coordinates } from "@/lib/geo";
import {
  MAX_CHAT_MESSAGES,
  MAX_MESSAGE_LENGTH,
  type ChatMessage as Message,
} from "@/lib/chat-schema";
export function AIChat({
  reading,
  activity,
  sensitivity,
  coordinates = null,
}: {
  reading: AirReading;
  activity: Activity;
  sensitivity: Sensitivity;
  coordinates?: Coordinates | null;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const ask = useServerFn(askAssistant);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, busy]);
  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
    },
    [],
  );
  async function send(question = input) {
    if (!question.trim() || busy) return;
    if (messages.length >= MAX_CHAT_MESSAGES) {
      setError("This conversation is full. Start a new conversation to continue.");
      return;
    }
    if (question.trim().length > MAX_MESSAGE_LENGTH) {
      setError("Please keep your question within 3,000 characters.");
      return;
    }
    const next: Message[] = [...messages, { role: "user", content: question.trim() }];
    setMessages(next);
    setInput("");
    setBusy(true);
    setError("");
    try {
      const result = await ask({
        data: {
          city: reading.city,
          ...(coordinates ? { coordinates } : {}),
          activity,
          sensitivity,
          messages: next,
        },
      });
      if (result.ok) setMessages([...next, { role: "assistant", content: result.text }]);
      else {
        setError(result.error);
        setInput(question);
        setMessages(messages);
      }
    } catch {
      setError("We could not reach the assistant. Please try again later.");
      setInput(question);
      setMessages(messages);
    } finally {
      setBusy(false);
    }
  }
  function speak(text: string) {
    if (!window.speechSynthesis) {
      setError("Speech output is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2 className="flex items-center gap-2">
          <Sparkles className="size-5 text-primary" /> BreatheWise assistant
        </h2>
        <Button
          variant="ghost"
          size="sm"
          disabled={busy || !messages.length}
          onClick={() => {
            setMessages([]);
            setInput("");
            setError("");
            window.speechSynthesis?.cancel();
            setSpeaking(false);
          }}
        >
          New conversation
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {reading.city} · {activity} · Air-quality context: {readingLabel(reading)}
      </p>
      <div className="chat-thread" aria-live="polite">
        {!messages.length && (
          <div className="py-9">
            <div className="brand-icon mb-5">
              <Sparkles />
            </div>
            <h3 className="text-xl font-semibold">A little clarity. A better day.</h3>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
              What would you like to know about the air around you?
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                "What does moderate AQI mean?",
                "How does PM2.5 affect us?",
                "Should I go cycling today?",
              ].map((q) => (
                <Button key={q} variant="outline" size="sm" onClick={() => send(q)}>
                  {q}
                </Button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`chat-message ${m.role}`}>
            <ReactMarkdown>{m.content}</ReactMarkdown>
            {m.role === "assistant" && (
              <Button
                title={speaking ? "Stop reading" : "Read answer aloud"}
                aria-label={speaking ? "Stop reading" : "Read answer aloud"}
                size="icon"
                variant="ghost"
                onClick={() => speak(m.content)}
                className="mt-2"
              >
                {speaking ? <Square /> : <Volume2 />}
              </Button>
            )}
          </div>
        ))}
        {busy && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" /> Considering your question…
          </div>
        )}
        <div ref={end} />
      </div>
      {error && (
        <p role="alert" className="mb-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <form
        className="chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <input
          aria-label="Ask BreatheWise"
          placeholder="Ask about air quality or your plans…"
          value={input}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(e) => setInput(e.target.value)}
          disabled={busy}
        />
        <Button
          variant="ghost"
          size="icon"
          type="button"
          title="Voice input is not connected yet"
          aria-label="Voice input is not connected yet"
          onClick={() => setError("Voice input is not connected yet. Please type your question.")}
        >
          <Mic />
        </Button>
        <Button
          size="icon"
          type="submit"
          aria-label="Send question"
          disabled={busy || !input.trim()}
        >
          {busy ? <LoaderCircle className="animate-spin" /> : <Send />}
        </Button>
      </form>
      <p className="mt-3 text-[11px] text-muted-foreground">
        AI can make mistakes. Model estimates are not a substitute for local observations. Not
        medical advice.
      </p>
    </section>
  );
}
