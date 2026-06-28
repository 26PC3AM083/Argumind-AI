import { motion } from "framer-motion";
import { Brain, MessageSquare, ShieldCheck, Sparkles, Trophy, ArrowLeft, Eye } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

type Evaluation = {
  logic: { score: number; strengths: string[]; weaknesses: string[]; tips: string[] };
  communication: { score: number; strengths: string[]; corrections: string[]; upgrades: string[] };
  accuracy: { score: number; issues: string[]; verified: string[] };
  mind_mirror: { analytical: number; emotional: number; creative: number; reactive: number; summary: string };
  best_argument: string;
  weakest_argument: string;
  mentor_summary: string;
  next_focus: string;
};

export function DebateResults({ debate, onBack }: { debate: { topic: string; overall_score: number | null; evaluation: unknown }; onBack?: () => void }) {
  const ev = debate.evaluation as Evaluation | null;
  if (!ev) {
    return (
      <div className="grid min-h-screen place-items-center gradient-hero text-sm text-muted-foreground">
        No evaluation available for this debate.
      </div>
    );
  }

  const judges = [
    { icon: Brain, name: "Logic Judge", score: ev.logic.score, color: "from-indigo-500 to-violet-500" },
    { icon: MessageSquare, name: "Communication Judge", score: ev.communication.score, color: "from-pink-500 to-rose-500" },
    { icon: ShieldCheck, name: "Fact Checker", score: ev.accuracy.score, color: "from-emerald-500 to-teal-500" },
  ];

  return (
    <div className="min-h-screen gradient-hero px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Link>
          {onBack && <Button variant="ghost" size="sm" onClick={onBack} className="rounded-full">View history</Button>}
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-8 text-center shadow-soft">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl gradient-primary shadow-glow">
            <Trophy className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold">Debate complete</h1>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{debate.topic}</p>
          <div className="mt-6 text-6xl font-bold gradient-text">{debate.overall_score}</div>
          <p className="mt-1 text-xs text-muted-foreground">Overall score</p>
        </motion.div>

        {/* Judges */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {judges.map((j, i) => (
            <motion.div key={j.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-strong rounded-2xl p-5 shadow-soft">
              <div className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${j.color} shadow-glow`}>
                <j.icon className="h-5 w-5 text-white" />
              </div>
              <div className="mt-3 text-xs font-medium text-muted-foreground">{j.name}</div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-3xl font-bold">{j.score}</span>
                <span className="text-xs text-muted-foreground">/100</span>
              </div>
              <Progress value={j.score} className="mt-2" />
            </motion.div>
          ))}
        </div>

        {/* Logic detail */}
        <DetailCard title="🧠 Logic" sections={[
          { label: "Strengths", items: ev.logic.strengths },
          { label: "Weaknesses", items: ev.logic.weaknesses },
          { label: "Improvement Tips", items: ev.logic.tips },
        ]} />

        <DetailCard title="🎤 Communication" sections={[
          { label: "Strengths", items: ev.communication.strengths },
          { label: "Corrections", items: ev.communication.corrections },
          { label: "Vocabulary Upgrades", items: ev.communication.upgrades },
        ]} />

        <DetailCard title="📊 Fact Check" sections={[
          { label: "Issues Found", items: ev.accuracy.issues },
          { label: "Verified Claims", items: ev.accuracy.verified },
        ]} />

        {/* Mind Mirror */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 glass-strong rounded-2xl p-6 shadow-soft">
          <div className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-primary" />
            <h2 className="font-display text-xl font-semibold">AI Mind Mirror™</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{ev.mind_mirror.summary}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              ["Analytical", ev.mind_mirror.analytical],
              ["Emotional", ev.mind_mirror.emotional],
              ["Creative", ev.mind_mirror.creative],
              ["Reactive", ev.mind_mirror.reactive],
            ].map(([label, val]) => (
              <div key={label as string}>
                <div className="flex justify-between text-xs"><span>{label}</span><span className="text-muted-foreground">{val as number}%</span></div>
                <Progress value={val as number} className="mt-1" />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Arguments + Mentor */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="glass-strong rounded-2xl p-5">
            <div className="text-xs font-semibold text-emerald-500">Best argument</div>
            <p className="mt-1 text-sm">{ev.best_argument}</p>
          </div>
          <div className="glass-strong rounded-2xl p-5">
            <div className="text-xs font-semibold text-rose-500">Weakest argument</div>
            <p className="mt-1 text-sm">{ev.weakest_argument}</p>
          </div>
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 glass-strong rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="font-display text-xl font-semibold">AI Mentor</h2>
          </div>
          <p className="mt-2 text-sm">{ev.mentor_summary}</p>
          <div className="mt-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
            <span className="font-semibold">Next focus: </span>{ev.next_focus}
          </div>
        </motion.div>

        <div className="mt-8 flex justify-center gap-3">
          <Button asChild className="rounded-full gradient-primary text-primary-foreground shadow-glow">
            <Link to="/debate">Start new debate</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/history">View history</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function DetailCard({ title, sections }: { title: string; sections: { label: string; items: string[] }[] }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 glass-strong rounded-2xl p-6 shadow-soft">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {sections.map((s) => (
          <div key={s.label}>
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{s.label}</div>
            <ul className="mt-2 space-y-1.5 text-sm">
              {s.items.length === 0 && <li className="text-muted-foreground">—</li>}
              {s.items.map((it, i) => <li key={i} className="flex gap-2"><span className="text-primary">•</span><span>{it}</span></li>)}
            </ul>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
