"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, X, Sparkles, Loader2 } from "lucide-react";
import { apiFetch, formatCurrency } from "@/lib/api";

const QUICK_PROMPTS = [
  "Suggest a weekly grocery list under $40",
  "What's on special offer right now?",
  "Items for a quick pasta dinner",
  "How does delivery & payment work?",
];

export default function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm **GreenBasket Assistant**. Ask me for grocery recommendations, meal-based shopping lists, in-stock alternatives, units, or delivery details!",
      products: [],
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, loading]);

  async function sendMessage(text) {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    const nextMessages = [...messages, { role: "user", content, products: [] }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const history = nextMessages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: content, history }),
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.data?.reply || "Here are some suggestions from our store.",
          products: res.data?.suggestedProducts || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err.message ||
            "GreenBasket Assistant is temporarily unavailable. Please try again shortly.",
          isError: true,
          products: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="mb-3 flex h-[480px] w-[min(370px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#14532D] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16A34A]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">GreenBasket Assistant</h3>
                  <p className="text-[11px] text-white/75">AI Shopping Helper &bull; Live Catalogue</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#F7F9F5] p-3.5">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-br-sm bg-[#14532D] text-white"
                        : msg.isError
                          ? "rounded-bl-sm border border-red-200 bg-red-50 text-red-700"
                          : "rounded-bl-sm border border-[#D6E4DA] bg-white text-[#132A1C]"
                    }`}
                  >
                    {msg.content}
                  </div>
                  {msg.products?.length > 0 && (
                    <div className="mt-2 grid w-full grid-cols-1 gap-1.5">
                      {msg.products.map((p) => (
                        <Link
                          key={p.id}
                          href={`/products/${p.id}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between rounded-xl border border-[#D6E4DA] bg-white px-3 py-2 text-xs transition-colors hover:border-[#16A34A] hover:bg-[#E8F5EC]"
                        >
                          <span className="truncate font-semibold text-[#132A1C]">{p.name}</span>
                          <span className="ml-2 shrink-0 font-bold text-[#14532D]">
                            {formatCurrency(p.effectivePrice)}/{p.unit}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#526B5B]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#16A34A]" />
                  <span>Checking live catalogue...</span>
                </div>
              )}

              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-full border border-[#D6E4DA] bg-white px-3 py-1.5 text-[11px] font-medium text-[#14532D] transition-colors hover:bg-[#E8F5EC]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 border-t border-[#D6E4DA] bg-white p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about groceries, meals, offers..."
                className="gb-input py-2"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="gb-btn-primary shrink-0 px-3 py-2"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open GreenBasket Assistant"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#14532D] text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
      >
        {open ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </button>
    </div>
  );
}
