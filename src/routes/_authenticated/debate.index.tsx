import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { createDebate } from "@/lib/debates.functions";
import { DEBATE_CATEGORIES, DIFFICULTIES, PERSONALITIES } from "@/lib/debate-constants";

export const Route = createFileRoute("/_authenticated/debate/")({
  component: DebateSetup,
});

function DebateSetup() {
  const navigate = useNavigate();
  const create = useServerFn(createDebate);
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<string>("Artificial Intelligence");
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<string>("intermediate");
  const [personality, setPersonality] = useState<string>("professor");
  const [loading, setLoading] = useState(false);

  async function start() {
    const finalTopic = topic.trim();
    if (!finalTopic) return toast.error("Pick a topic to debate");
    setLoading(true);
    try {
      const { id } = await create({ data: { topic: finalTopic, category, difficulty: difficulty as never, personality } });
      navigate({ to: "/debate/$debateId", params: { debateId: id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to start");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen gradient-hero px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link to="/dashboard" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to dashboard
        </Link>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-8 shadow-soft">
          <div className="mb-6 flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" /> Step {step} of 3
          </div>

          {step === 1 && (
            <div>
              <h1 className="font-display text-3xl font-bold">Pick a debate topic</h1>
              <p className="mt-2 text-sm text-muted-foreground">Choose a category, then tell us exactly what you want to debate.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {DEBATE_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      category === c ? "gradient-primary text-primary-foreground border-transparent shadow-glow" : "glass hover:bg-accent"
                    }`}
                  >{c}</button>
                ))}
              </div>
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. AI will replace most knowledge workers within 10 years"
                className="mt-6 h-12 rounded-xl bg-background/60"
              />
              <div className="mt-6 flex justify-end">
                <Button onClick={() => setStep(2)} disabled={!topic.trim()} className="rounded-full gradient-primary text-primary-foreground shadow-glow">
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h1 className="font-display text-3xl font-bold">Set the difficulty</h1>
              <p className="mt-2 text-sm text-muted-foreground">How hard should your AI opponent push you?</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setDifficulty(d.id)}
                    className={`rounded-2xl border p-5 text-left transition ${
                      difficulty === d.id ? "border-primary bg-primary/5 shadow-glow" : "glass hover:bg-accent"
                    }`}
                  >
                    <div className="font-semibold">{d.label}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{d.desc}</div>
                  </button>
                ))}
              </div>
              <div className="mt-6 flex justify-between">
                <Button variant="ghost" onClick={() => setStep(1)} className="rounded-full">Back</Button>
                <Button onClick={() => setStep(3)} className="rounded-full gradient-primary text-primary-foreground shadow-glow">
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h1 className="font-display text-3xl font-bold">Choose your opponent</h1>
              <p className="mt-2 text-sm text-muted-foreground">Each personality has a unique style and reasoning approach.</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {PERSONALITIES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPersonality(p.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      personality === p.id ? "border-primary bg-primary/5 shadow-glow" : "glass hover:bg-accent"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{p.emoji}</span>
                      <span className="font-semibold">{p.name}</span>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">{p.style}</div>
                  </button>
                ))}
              </div>
              <div className="mt-6 flex justify-between">
                <Button variant="ghost" onClick={() => setStep(2)} className="rounded-full">Back</Button>
                <Button onClick={start} disabled={loading} className="rounded-full gradient-primary text-primary-foreground shadow-glow">
                  {loading ? "Starting…" : "Start debate"} <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
