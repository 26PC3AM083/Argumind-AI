import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Send, Copy, RefreshCw, Flag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getDebate, evaluateDebate } from "@/lib/debates.functions";
import { PERSONALITIES, DIFFICULTIES } from "@/lib/debate-constants";
import { DebateResults } from "@/components/debate-results";

export const Route = createFileRoute("/_authenticated/debate/$debateId")({
  component: DebatePage,
});

function DebatePage() {
  const { debateId } = Route.useParams();
  const navigate = useNavigate();
  const getDebateFn = useServerFn(getDebate);
  const evaluateFn = useServerFn(evaluateDebate);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["debate", debateId],
    queryFn: () => getDebateFn({ data: { id: debateId } }),
  });

  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data: s }) => setToken(s.session?.access_token ?? null));
  }, []);

  const initialMessages: UIMessage[] = (data?.messages ?? []).map((m) => ({
    id: m.id,
    role: m.role as "user" | "assistant",
    parts: [{ type: "text", text: m.content }],
  }));

  const transport = useMemo(
    () => new DefaultChatTransport({
      api: "/api/debate-chat",
      body: { debateId },
      fetch: async (input, init) => {
        const { data: sessionData } = await supabase.auth.getSession();
        const accessToken = sessionData.session?.access_token;
        if (!accessToken) throw new Error("Your session is still starting. Please try again.");
        const headers = new Headers(init?.headers);
        headers.set("Authorization", `Bearer ${accessToken}`);
        return fetch(input, { ...init, headers });
      },
    }),
    [debateId],
  );

  const { messages, sendMessage, status, regenerate, setMessages } = useChat({
    id: debateId,
    transport,
    onError: (e) => toast.error(e.message ?? "Stream failed"),
  });

  // Seed messages once data loads
  const seeded = useRef(false);
  useEffect(() => {
    if (!seeded.current && data) {
      setMessages(initialMessages);
      seeded.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const [evaluating, setEvaluating] = useState(false);
  const [showResults, setShowResults] = useState(false);

  if (isLoading || !data || !token) {
    return (
      <div className="grid min-h-screen place-items-center gradient-hero">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }


  const { debate } = data;
  const personality = PERSONALITIES.find((p) => p.id === debate.personality);
  const difficulty = DIFFICULTIES.find((d) => d.id === debate.difficulty);
  const busy = status === "submitted" || status === "streaming";

  async function handleSend() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    await sendMessage({ text });
  }

  async function handleEvaluate() {
    if (messages.length < 2) return toast.error("Have at least one exchange first");
    setEvaluating(true);
    try {
      await evaluateFn({ data: { id: debateId } });
      await refetch();
      setShowResults(true);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Evaluation failed");
    } finally {
      setEvaluating(false);
    }
  }

  if (showResults || debate.status === "completed") {
    return <DebateResults debate={debate} onBack={() => navigate({ to: "/history" })} />;
  }

  return (
    <div className="flex h-screen flex-col gradient-hero">
      {/* Header */}
      <div className="border-b border-border/40 bg-background/40 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/dashboard" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Exit
          </Link>
          <div className="flex flex-1 flex-col items-center text-center">
            <div className="line-clamp-1 max-w-md text-sm font-semibold">{debate.topic}</div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
              <span>{personality?.emoji} {personality?.name}</span>
              <span>•</span>
              <span>{difficulty?.label}</span>
            </div>
          </div>
          <Button type="button" onClick={handleEvaluate} disabled={evaluating || messages.length < 2} size="sm" className="rounded-full gradient-primary text-primary-foreground shadow-glow">
            {evaluating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flag className="h-4 w-4" />} End
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
          {messages.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-2xl p-6 text-center">
              <div className="text-3xl">{personality?.emoji}</div>
              <p className="mt-2 text-sm text-muted-foreground">
                Open with your position. {personality?.name} will respond in character.
              </p>
            </motion.div>
          )}
          <AnimatePresence initial={false}>
            {messages.map((m, i) => {
              const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
              const isUser = m.role === "user";
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div className={isUser ? "max-w-[85%] rounded-2xl gradient-primary px-4 py-3 text-primary-foreground shadow-glow" : "max-w-[90%]"}>
                    {isUser ? (
                      <div className="whitespace-pre-wrap text-sm">{text}</div>
                    ) : (
                      <>
                        <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{personality?.emoji} {personality?.name}</span>
                        </div>
                        <div className="prose prose-sm dark:prose-invert max-w-none [&_p]:my-2 [&_strong]:text-foreground">
                          <ReactMarkdown>{text}</ReactMarkdown>
                        </div>
                        <div className="mt-1 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <button type="button" onClick={() => { navigator.clipboard.writeText(text); toast.success("Copied"); }} className="rounded-md p-1 text-muted-foreground hover:bg-accent">
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          {i === messages.length - 1 && (
                            <button type="button" onClick={() => regenerate()} className="rounded-md p-1 text-muted-foreground hover:bg-accent">
                              <RefreshCw className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {busy && status === "submitted" && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> {personality?.name} is thinking…
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-border/40 bg-background/40 backdrop-blur-xl">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <div className="glass-strong flex items-end gap-2 rounded-2xl p-2 shadow-soft">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
              }}
              placeholder={busy ? "Wait for response…" : "Make your argument…"}
              rows={1}
              className="min-h-[44px] flex-1 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
              disabled={busy}
            />
            <Button type="button" onClick={handleSend} disabled={busy || !input.trim()} size="icon" className="h-10 w-10 shrink-0 rounded-xl gradient-primary text-primary-foreground shadow-glow">
              <Send className="h-4 w-4" />
            </Button>

          </div>
          <p className="mt-2 text-center text-[10px] text-muted-foreground">Press Enter to send · Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  );
}
