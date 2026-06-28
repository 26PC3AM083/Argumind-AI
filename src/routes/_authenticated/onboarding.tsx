import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  MessageSquare,
  Mic,
  Briefcase,
  Sparkles,
  Activity,
  Crown,
  ArrowRight,
  Loader2,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [{ title: "Welcome — ArguMind AI" }] }),
  component: Onboarding,
});

const skills = [
  { id: "communication", label: "Communication", icon: MessageSquare },
  { id: "debating", label: "Debating", icon: Sparkles },
  { id: "public_speaking", label: "Public Speaking", icon: Mic },
  { id: "interview", label: "Interview Skills", icon: Briefcase },
  { id: "leadership", label: "Leadership", icon: Crown },
  { id: "critical_thinking", label: "Critical Thinking", icon: Activity },
];

const levels = [
  { id: "beginner", label: "Beginner", desc: "Just getting started" },
  { id: "intermediate", label: "Intermediate", desc: "Some experience" },
  { id: "advanced", label: "Advanced", desc: "Ready to compete" },
];

function Onboarding() {
  const navigate = useNavigate();
  const { user } = Route.useRouteContext();
  const [step, setStep] = useState(1);
  const [skill, setSkill] = useState<string | null>(null);
  const [level, setLevel] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function finish() {
    if (!skill || !level) return;
    setSaving(true);
    const { error } = await supabase.from("user_preferences").upsert({
      user_id: user.id,
      focus_skill: skill,
      confidence_level: level,
      onboarded: true,
    });
    if (error) {
      toast.error(error.message);
      setSaving(false);
      return;
    }
    toast.success("You're all set!");
    navigate({ to: "/dashboard" as never });
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center gradient-hero px-4 py-12">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-float absolute left-10 top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div
          className="animate-float absolute bottom-10 right-10 h-80 w-80 rounded-full bg-[color:var(--primary-glow)]/25 blur-3xl"
          style={{ animationDelay: "-3s" }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-2xl"
      >
        {/* progress */}
        <div className="mb-6 flex items-center justify-center gap-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className={`h-1.5 w-12 rounded-full transition-all ${
                step >= i ? "gradient-primary" : "bg-border"
              }`}
            />
          ))}
        </div>

        <div className="glass-strong rounded-3xl p-8 shadow-glow sm:p-10">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="s1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35 }}
              >
                <h1 className="font-display text-3xl font-bold sm:text-4xl">
                  What do you want to <span className="gradient-text">improve?</span>
                </h1>
                <p className="mt-2 text-muted-foreground">
                  Pick the skill you'd like to focus on first.
                </p>

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {skills.map((s) => {
                    const active = skill === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => setSkill(s.id)}
                        className={`group flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                          active
                            ? "border-primary bg-primary/5 shadow-soft"
                            : "border-border hover:border-primary/40 hover:bg-accent/30"
                        }`}
                      >
                        <div
                          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-all ${
                            active
                              ? "gradient-primary shadow-glow"
                              : "bg-secondary"
                          }`}
                        >
                          <s.icon
                            className={`h-5 w-5 ${active ? "text-primary-foreground" : "text-foreground"}`}
                          />
                        </div>
                        <span className="flex-1 font-medium">{s.label}</span>
                        {active && <Check className="h-5 w-5 text-primary" />}
                      </button>
                    );
                  })}
                </div>

                <Button
                  disabled={!skill}
                  onClick={() => setStep(2)}
                  className="mt-8 w-full rounded-full gradient-primary py-6 text-base font-medium text-primary-foreground shadow-glow disabled:opacity-50"
                >
                  Continue <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="s2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35 }}
              >
                <h1 className="font-display text-3xl font-bold sm:text-4xl">
                  What's your current <span className="gradient-text">confidence level?</span>
                </h1>
                <p className="mt-2 text-muted-foreground">
                  We'll tune the difficulty for you.
                </p>

                <div className="mt-7 space-y-3">
                  {levels.map((l) => {
                    const active = level === l.id;
                    return (
                      <button
                        key={l.id}
                        onClick={() => setLevel(l.id)}
                        className={`flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition-all ${
                          active
                            ? "border-primary bg-primary/5 shadow-soft"
                            : "border-border hover:border-primary/40 hover:bg-accent/30"
                        }`}
                      >
                        <div className="flex-1">
                          <div className="font-semibold">{l.label}</div>
                          <div className="text-sm text-muted-foreground">{l.desc}</div>
                        </div>
                        {active && (
                          <div className="grid h-7 w-7 place-items-center rounded-full gradient-primary">
                            <Check className="h-4 w-4 text-primary-foreground" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="rounded-full px-6"
                  >
                    Back
                  </Button>
                  <Button
                    disabled={!level || saving}
                    onClick={finish}
                    className="flex-1 rounded-full gradient-primary py-6 text-base font-medium text-primary-foreground shadow-glow"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Enter dashboard <ArrowRight className="ml-1 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
