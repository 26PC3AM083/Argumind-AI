import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Mic, Sparkles, Presentation, GraduationCap, Scale, Rocket } from "lucide-react";
import { AppShell } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { SPEECH_SCENARIOS, type SpeechScenarioId } from "@/lib/speech-constants";
import { evaluateSpeech, listSpeeches } from "@/lib/speech.functions";

export const Route = createFileRoute("/_authenticated/speech")({
  head: () => ({ meta: [{ title: "Speech Lab — ArguMind AI" }] }),
  component: SpeechPage,
});

const ICONS = { Presentation, GraduationCap, Mic, Scale, Rocket } as const;

function SpeechPage() {
  const evalFn = useServerFn(evaluateSpeech);
  const listFn = useServerFn(listSpeeches);
  const [scenario, setScenario] = useState<SpeechScenarioId>("stage");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof evaluateSpeech>> | null>(null);
  const { data: past, refetch } = useQuery({ queryKey: ["speeches"], queryFn: () => listFn() });

  async function run() {
    if (text.trim().length < 40) return toast.error("Add at least a couple of sentences.");
    setLoading(true);
    try {
      const r = await evalFn({ data: { scenario, transcript: text.trim() } });
      setResult(r);
      toast.success(`Scored ${r.overall} · +${r.xp} XP`);
      await refetch();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setLoading(false); }
  }

  return (
    <AppShell>
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-6 shadow-soft sm:p-8">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Speech Lab</div>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Sharpen any speech.</h1>
        <p className="mt-1 max-w-2xl text-muted-foreground">Pick a scenario, paste or type your speech. AI scores it on five dimensions and rewrites a sharper version in your voice.</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SPEECH_SCENARIOS.map((s) => {
            const Icon = ICONS[s.icon as keyof typeof ICONS];
            return (
              <button key={s.id} onClick={() => setScenario(s.id)}
                className={`rounded-2xl border p-3 text-left transition ${scenario === s.id ? "border-primary bg-primary/5 shadow-glow" : "glass hover:bg-accent"}`}>
                <Icon className="h-5 w-5 text-primary" />
                <div className="mt-2 text-sm font-semibold">{s.label}</div>
                <div className="text-[11px] text-muted-foreground">{s.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          <label className="text-sm font-medium">Your speech</label>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={8}
            placeholder="Paste or write the speech you want feedback on…"
            className="mt-2 rounded-2xl bg-background/60" />
          <div className="mt-1 text-xs text-muted-foreground">{text.length} characters</div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button onClick={run} disabled={loading} className="rounded-full gradient-primary text-primary-foreground shadow-glow">
            <Sparkles className="h-4 w-4" /> {loading ? "Analyzing…" : "Get feedback"}
          </Button>
        </div>
      </motion.section>

      {result && (
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="glass-strong rounded-3xl p-6 text-center shadow-soft">
            <div className="text-6xl font-bold gradient-text">{result.overall}</div>
            <p className="mt-1 text-xs text-muted-foreground">Overall</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-5">
            {(["clarity", "structure", "confidence", "persuasion", "emotional_control"] as const).map((k) => (
              <div key={k} className="glass rounded-2xl p-4 shadow-soft">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{k.replace("_", " ")}</div>
                <div className="mt-1 text-2xl font-bold gradient-text">{result.evaluation[k]}</div>
                <Progress value={result.evaluation[k]} className="mt-2 h-2" />
              </div>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="glass rounded-3xl p-6 shadow-soft">
              <h3 className="font-display text-lg font-bold">Strengths</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {result.evaluation.strengths.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div className="glass rounded-3xl p-6 shadow-soft">
              <h3 className="font-display text-lg font-bold">Improvements</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {result.evaluation.improvements.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          </div>
          <div className="glass rounded-3xl p-6 shadow-soft">
            <h3 className="font-display text-lg font-bold">Confidence analysis</h3>
            <p className="mt-2 text-sm text-muted-foreground">{result.evaluation.confidence_analysis}</p>
          </div>
          <div className="glass rounded-3xl p-6 shadow-soft">
            <h3 className="font-display text-lg font-bold">Rewritten, sharper version</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm">{result.evaluation.improved_speech}</p>
          </div>
        </motion.section>
      )}

      <section className="glass rounded-3xl p-6 shadow-soft">
        <h3 className="font-display text-lg font-bold">Past speeches</h3>
        {!past || past.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No speeches yet.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {past.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl border bg-background/40 p-3 text-sm">
                <div>
                  <div className="font-medium capitalize">{p.scenario.replace("_", " ")}</div>
                  <div className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</div>
                </div>
                <div className="font-semibold gradient-text">{p.overall_score ?? "—"}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
