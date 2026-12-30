"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { RichMathText } from "@/components/math/rich-math-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  modelId?: string;
}

interface AiTutorDrawerProps {
  open: boolean;
  onClose: () => void;
  questionId: string;
  examShortName: string;
  stageContext: 1 | 2 | 3;
  maxHintLevelSeen: number;
}

const STARTER_PROMPTS = [
  "Which concept should I start thinking about here?",
  "Can you explain this more simply?",
  "Why does the key principle apply — and when would it fail?",
  "Show me an alternative way to think about this.",
];

export function AiTutorDrawer({
  open,
  onClose,
  questionId,
  examShortName,
  stageContext,
  maxHintLevelSeen,
}: AiTutorDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setStatusNotice(null);
    const nextHistory = [...messages, { role: "user" as const, content: trimmed }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId,
          stageContext,
          maxHintLevelSeen,
          message: trimmed,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        modelId?: string;
        error?: string;
        code?: string;
      };

      if (!res.ok || !data.reply) {
        setStatusNotice(
          data.error ?? "The tutor could not respond right now. Please try again.",
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply!, modelId: data.modelId },
      ]);
    } catch {
      setStatusNotice("Network error while contacting the AI Tutor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/35 backdrop-blur-[2px] lg:hidden"
          />
          <motion.aside
            role="dialog"
            aria-label="AI Personal Tutor"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-serif text-lg font-medium leading-tight text-ink">
                    Personal Tutor
                  </h2>
                  <p className="text-[11px] text-ink-subtle">
                    Calibrated for {examShortName} · Stage {stageContext} mode
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI Tutor"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* AI Attribution Notice */}
            <div className="border-b border-border bg-surface-subtle/60 px-5 py-2 text-[11px] text-ink-muted">
              <Sparkles className="mr-1 inline h-3 w-3 text-accent" aria-hidden="true" />
              AI-generated guidance — always verify against the official solution.
            </div>

            {/* Conversation Feed */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {messages.length === 0 && (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-ink-muted">
                    Ask doubts about this exact question. While you are in{" "}
                    <strong className="text-ink">Stage {stageContext}</strong>, I
                    will guide your reasoning without spoiling the answer.
                  </p>
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                      Suggested doubts
                    </p>
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="block w-full cursor-pointer rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-left text-xs text-ink transition-colors hover:border-accent/40 hover:bg-accent-soft/45"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "flex flex-col gap-1",
                    msg.role === "user" ? "items-end" : "items-start",
                  )}
                >
                  <Badge tone={msg.role === "user" ? "neutral" : "accent"} className="text-[10px]">
                    {msg.role === "user" ? "You" : "AI Tutor"}
                  </Badge>
                  <div
                    className={cn(
                      "max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                      msg.role === "user"
                        ? "bg-accent text-accent-ink"
                        : "border border-border bg-canvas text-ink",
                    )}
                  >
                    {msg.role === "assistant" ? (
                      <RichMathText content={msg.content} />
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="rounded-2xl border border-border bg-canvas px-4 py-3 text-xs text-ink-subtle">
                  Thinking through your question...
                </div>
              )}

              {statusNotice && (
                <div
                  role="status"
                  className="rounded-2xl border border-hint/30 bg-hint-soft/75 px-4 py-3 text-xs leading-relaxed text-ink"
                >
                  {statusNotice}
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="border-t border-border bg-canvas p-4"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about a step, assumption, or concept..."
                  aria-label="Ask the AI tutor"
                  className="h-10 flex-1 rounded-xl border border-border bg-surface px-3.5 text-sm text-ink placeholder:text-ink-subtle focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
                />
                <Button
                  type="submit"
                  size="md"
                  disabled={!input.trim() || loading}
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
