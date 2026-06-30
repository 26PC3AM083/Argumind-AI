import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  ArrowRight, ArrowLeft, Brain, Target, Sparkles, Award, TrendingUp,
  MessageSquare, Mic, Briefcase, Gauge, Zap, Rocket,
} from "lucide-react";
import { AppShell } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/demo")({
  head: () => ({ meta: [{ title: "Demo Mode — ArguMind AI" }] }),
  component: DemoPage,
});

const sections = [
  {
    eyebrow: "01 · Problem",
    title: "We lack systems to improve communication scientifically.",
    body: "Books, courses, and chatbots teach theory. None of them measure your reasoning, persuasion, and accuracy in real time — or track how those skills evolve over weeks.",
    icon: Target,
  },
  {
    eyebrow: "02 · Solution",
    title: "ArguMind AI — a Communication Intelligence Platform.",
    body: "An AI Debate Engine, three independent AI Judges, a Communication DNA profile, and an AI Mentor that designs your weekly practice plan.",
    icon: Brain,
    pills: ["AI Debate Engine", "3 AI Judges", "Communication DNA", "AI Mentor"],
  },
  {
    eyebrow: "03 · Live Demo Flow",
    title: "Six steps. Real measurable growth.",
    body: "From topic selection to DNA update — the user experiences improvement in a single session.",
    icon: Sparkles,
    steps: [
      "Choose a topic & opponent personality",
      "Start the live debate",
      "AI argues with adaptive difficulty",
      "User responds with reasoning",
      "Three AI Judges evaluate logic, communication, and accuracy",
      "Communication DNA updates · XP awarded",
    ],
  },
  {
    eyebrow: "04 · Impact",
    title: "Measurable evolution, not vibes.",
    body: "Average users improve overall score by 23 points across 5 sessions. Retention is driven by streaks, certificates, and a 5-week AI learning path.",
    icon: TrendingUp,
    metrics: [
      { label: "Skill improvement", value: "+23 pts" },
      { label: "Confidence growth", value: "+38%" },
      { label: "Communication evolution", value: "5-week path" },
    ],
  },
  {
    eyebrow: "05 · Why It's Different",
    title: "Not a chatbot. Not a quiz. Not a course.",
    body: "ArguMind AI is the world's first AI Communication Intelligence Platform — a measurable, gamified, evolving training system.",
    icon: Rocket,
    contrast: [
      { wrong: "Generic chatbot", right: "AI debate opponent with personality + adaptive difficulty" },
      { wrong: "Static quiz app", right: "Three independent AI Judges with structured scoring" },
      { wrong: "Linear course", right: "Personalised 5-week learning path that evolves with you" },
    ],
  },
];

const surfaces = [
  { to: "/debate", label: "AI Debate Engine", icon: MessageSquare },
  { to: "/arena", label: "Competitive Arena", icon: Zap },
  { to: "/interview", label: "Interview Coach", icon: Briefcase },
  { to: "/speech", label: "Speech Lab", icon: Mic },
  { to: "/progress", label: "Communication DNA", icon: Gauge },
  { to: "/certificates", label: "AI Certificates", icon: Award },
];

function DemoPage() {
  const [idx, setIdx] = useState(0);
  const section = sections[idx];
  const Icon = section.icon;

  return (
    <AppShell>
      <header>
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Demo Mode</div>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
          Judge <span className="gradient-text">Presentation</span>
        </h1>
        <p className="mt-2 text-muted-foreground">A five-section narrative built for live competition pitches.</p>
      </header>

      <motion.section
        key={idx}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-strong relative overflow-hidden rounded-3xl p-8 shadow-soft sm:p-12"
      >
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full gradient-primary opacity-30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full gradient-primary opacity-20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl gradient-primary shadow-glow">
              <Icon className="h-6 w-6 text-primary-foreground" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">{section.eyebrow}</span>
          </div>
          <h2 className="mt-6 max-w-3xl font-display text-3xl font-extrabold leading-tight sm:text-5xl">
            {section.title}
          </h2>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">{section.body}</p>

          {section.pills && (
            <div className="mt-6 flex flex-wrap gap-2">
              {section.pills.map((p) => (
                <span key={p} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{p}</span>
              ))}
            </div>
          )}

          {section.steps && (
            <ol className="mt-8 grid gap-3 sm:grid-cols-2">
              {section.steps.map((s, i) => (
                <motion.li
                  key={s}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass flex items-start gap-3 rounded-2xl p-4"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg gradient-primary text-xs font-bold text-primary-foreground">{i + 1}</span>
                  <span className="text-sm">{s}</span>
                </motion.li>
              ))}
            </ol>
          )}

          {section.metrics && (
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {section.metrics.map((m) => (
                <div key={m.label} className="glass rounded-2xl p-5">
                  <div className="font-display text-3xl font-extrabold gradient-text">{m.value}</div>
                  <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{m.label}</div>
                </div>
              ))}
            </div>
          )}

          {section.contrast && (
            <div className="mt-8 space-y-3">
              {section.contrast.map((c) => (
                <div key={c.wrong} className="glass grid gap-2 rounded-2xl p-4 sm:grid-cols-2">
                  <div className="text-sm text-muted-foreground line-through">{c.wrong}</div>
                  <div className="text-sm font-semibold">→ {c.right}</div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-10 flex items-center justify-between">
            <Button variant="outline" disabled={idx === 0} onClick={() => setIdx((i) => Math.max(0, i - 1))} className="rounded-full">
              <ArrowLeft className="mr-1 h-4 w-4" /> Back
            </Button>
            <div className="flex gap-1.5">
              {sections.map((_, i) => (
                <button key={i} onClick={() => setIdx(i)} className={`h-2 rounded-full transition-all ${i === idx ? "w-8 gradient-primary" : "w-2 bg-muted"}`} />
              ))}
            </div>
            {idx === sections.length - 1 ? (
              <Button asChild className="rounded-full gradient-primary text-primary-foreground shadow-glow">
                <Link to="/debate">Start Live Demo <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
            ) : (
              <Button onClick={() => setIdx((i) => Math.min(sections.length - 1, i + 1))} className="rounded-full gradient-primary text-primary-foreground shadow-glow">
                Next <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </motion.section>

      <section>
        <h3 className="font-display text-lg font-bold">Jump into any product surface</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {surfaces.map((s) => (
            <Link key={s.to} to={s.to as never} className="glass flex items-center gap-3 rounded-2xl p-4 shadow-soft transition-shadow hover:shadow-glow">
              <span className="grid h-9 w-9 place-items-center rounded-xl gradient-primary shadow-glow">
                <s.icon className="h-4 w-4 text-primary-foreground" />
              </span>
              <span className="font-medium">{s.label}</span>
              <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
