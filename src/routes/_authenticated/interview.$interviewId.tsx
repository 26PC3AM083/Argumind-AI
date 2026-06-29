import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Send, Flag, Loader2, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getInterview, evaluateInterview } from "@/lib/interview.functions";
import { INTERVIEW_MODES } from "@/lib/interview-constants";

export const Route = createFileRoute("/_authenticated/interview/$interviewId")({
  component: InterviewChat,
});

function InterviewChat() {
  const { interviewId } = Route.useParams();
  const getFn = useServerFn(getInterview);
  const evalFn = useServerFn(evaluateInterview);
  const { data, refetch } = useQuery({ queryKey: ["interview", interviewId], queryFn: () => getFn({ data: { id: interviewId } }) });

  const [token, setToken] = useState<string | null>(null);
  useEffect(() => { supabase.auth.getSession().then(({ data: s }) => setToken(s.session?.access_token ?? null)); }, []);

  const rawTranscript = (Array.isArray(data?.transcript) ? data!.transcript : []) as Array<{ role: string; content: string } | null>;
  const initial: UIMessage[] = rawTranscript
    .filter((m): m is { role: string; content: string } => !!m && typeof m === "object" && "role" in m && "content" in m)
    .map((m, i) => ({
      id: `${i}-${m.role}`,
      role: m.role as "user" | "assistant",
      parts: [{ type: "text", text: m.content }],
    }));

  const transport = token ? new DefaultChatTransport({
    api: "/api/interview-chat",
    headers: { Authorization: `Bearer ${token}` },
    body: { interviewId },
  }) : undefined;

  const { messages, sendMessage, status, setMessages } = useChat({
    id: interviewId, transport,
    onError: (e) => toast.error(e.message ?? "Stream failed"),
  });

  const seeded = useRef(false);
  useEffect(() => {
    if (!seeded.current && data) { setMessages(initial); seeded.current = true; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const [input, setInput] = useState("");
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => { scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: "smooth" }); }, [messages, status]);

  const [ending, setEnding] = useState(false);
  const [result, setResult] = useState<{ overall: number; evaluation: { interview_score: number; communication_score: number; confidence_score: number; weak_answers: { question: string; why: string }[]; improved_answers: { question: string; suggested: string }[]; summary: string; next_focus: string } } | null>(null);

  if (!data) return <div className="grid min-h-screen place-items-center gradient-hero"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  const mode = INTERVIEW_MODES.find((m) => m.id === data.mode);

  async function send() {
    const text = input.trim(); if (!text) return; setInput("");
    if (!transport) return toast.error("Connecting…");
    await sendMessage({ role: "user", parts: [{ type: "text", text }] });
  }
  async function endInterview() {
    setEnding(true);
    try {
      const r = await evalFn({ data: { id: interviewId } });
      setResult({ overall: r.overall, evaluation: r.evaluation as never });
      toast.success(`Scored ${r.overall} · +${r.xp} XP`);
      await refetch();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setEnding(false); }
  }

  if (result) {
    const ev = result.evaluation;
    return (
      <div className="min-h-screen gradient-hero px-4 py-10">
        <div className="mx-auto max-w-3xl space-y-4">
          <Link to="/interview" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Interview Coach</Link>
          <div className="glass-strong rounded-3xl p-8 text-center shadow-soft">
            <Briefcase className="mx-auto h-10 w-10 text-primary" />
            <h1 className="mt-2 font-display text-3xl font-bold">Interview complete</h1>
            <div className="mt-4 text-6xl font-bold gradient-text">{result.overall}</div>
            <p className="mt-1 text-xs text-muted-foreground">Overall</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <ScoreCard label="Interview" v={ev.interview_score} />
            <ScoreCard label="Communication" v={ev.communication_score} />
            <ScoreCard label="Confidence" v={ev.confidence_score} />
          </div>
          <div className="glass rounded-3xl p-6 shadow-soft">
            <h3 className="font-display text-lg font-bold">Summary</h3>
            <p className="mt-2 text-sm text-muted-foreground">{ev.summary}</p>
            <p className="mt-2 text-sm"><span className="font-semibold">Next focus:</span> {ev.next_focus}</p>
          </div>
          {ev.weak_answers.length > 0 && (
            <div className="glass rounded-3xl p-6 shadow-soft">
              <h3 className="font-display text-lg font-bold">Weak answers</h3>
              <ul className="mt-3 space-y-3">
                {ev.weak_answers.map((w, i) => (
                  <li key={i} className="rounded-xl border bg-background/40 p-3">
                    <div className="text-sm font-medium">{w.question}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{w.why}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {ev.improved_answers.length > 0 && (
            <div className="glass rounded-3xl p-6 shadow-soft">
              <h3 className="font-display text-lg font-bold">Improved answers</h3>
              <ul className="mt-3 space-y-3">
                {ev.improved_answers.map((w, i) => (
                  <li key={i} className="rounded-xl border bg-background/40 p-3">
                    <div className="text-sm font-medium">{w.question}</div>
                    <div className="mt-1 text-sm">{w.suggested}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col gradient-hero">
      <header className="sticky top-0 z-10 glass-strong border-b">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/interview" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Exit</Link>
          <div className="text-xs font-semibold capitalize">{mode?.label}</div>
          <Button onClick={endInterview} disabled={ending || messages.length < 2} size="sm" variant="outline" className="rounded-full">
            <Flag className="h-3.5 w-3.5" /> {ending ? "Scoring…" : "End & score"}
          </Button>
        </div>
      </header>
      <div ref={scroll} className="mx-auto w-full max-w-3xl flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-8 text-center shadow-soft">
            <Briefcase className="mx-auto h-8 w-8 text-primary" />
            <h2 className="mt-3 font-display text-xl font-bold">Ready when you are</h2>
            <p className="mt-1 text-sm text-muted-foreground">Say "ready" or share a brief intro to begin.</p>
          </motion.div>
        )}
        <div className="space-y-4">
          {messages.map((m) => {
            const text = m.parts?.map((p) => (p.type === "text" ? p.text : "")).join("") ?? "";
            return (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-soft ${m.role === "user" ? "gradient-primary text-primary-foreground" : "glass"}`}>
                  <div className="prose prose-sm max-w-none dark:prose-invert"><ReactMarkdown>{text}</ReactMarkdown></div>
                </div>
              </div>
            );
          })}
          {status === "streaming" && <div className="flex justify-start"><div className="glass rounded-2xl px-4 py-3 text-sm text-muted-foreground">Thinking…</div></div>}
        </div>
      </div>
      <div className="sticky bottom-0 glass-strong border-t">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <div className="flex items-end gap-2">
            <Textarea
              value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Type your answer…" rows={1} className="min-h-[44px] resize-none rounded-2xl bg-background/60"
            />
            <Button onClick={send} disabled={status === "streaming" || !input.trim()} className="rounded-2xl gradient-primary text-primary-foreground shadow-glow">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoreCard({ label, v }: { label: string; v: number }) {
  return (
    <div className="glass rounded-2xl p-4 shadow-soft">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-3xl font-bold gradient-text">{v}</div>
      <Progress value={v} className="mt-2 h-2" />
    </div>
  );
}
