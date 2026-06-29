import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { Swords, Trophy, Shield, Timer, ArrowRight, Crown } from "lucide-react";
import { AppShell } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ARENA_MODES, ARENA_RANKS, rankFromPoints, nextRank } from "@/lib/arena-constants";
import { getArenaConfig } from "@/lib/arena.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/arena/")({
  head: () => ({ meta: [{ title: "Arena — ArguMind AI" }] }),
  component: ArenaIndex,
});

const ICONS = { Swords, Trophy, Shield, Timer } as const;

function ArenaIndex() {
  const navigate = useNavigate();
  const getCfg = useServerFn(getArenaConfig);
  const { data, isLoading } = useQuery({ queryKey: ["arena"], queryFn: () => getCfg() });
  const arena = data?.arena ?? { rank_points: 0, wins: 0, losses: 0, current_rank: "bronze", survival_best: 0, tournament_progress: {} as Record<string, unknown> };
  const rank = rankFromPoints(arena.rank_points ?? 0);
  const next = nextRank(arena.rank_points ?? 0);
  const progress = next ? Math.min(100, Math.round(((arena.rank_points - rank.min) / (next.min - rank.min)) * 100)) : 100;

  return (
    <AppShell>
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-3xl p-6 shadow-soft sm:p-8">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Arena</div>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Compete. Climb. Conquer.</h1>
        <p className="mt-1 max-w-2xl text-muted-foreground">Pick a mode and battle the AI. Every match moves your rank.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${rank.color} shadow-glow`}>
                <Crown className="h-6 w-6 text-white" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Current Rank</div>
                <div className="font-display text-2xl font-bold">{rank.label}</div>
              </div>
            </div>
            <Progress value={progress} className="mt-4 h-3" />
            <p className="mt-2 text-sm text-muted-foreground">
              {next
                ? `${arena.rank_points} / ${next.min} pts → ${next.label}`
                : "Top rank reached. Defend your throne."}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 md:w-[320px]">
            <Stat label="Wins" value={arena.wins ?? 0} />
            <Stat label="Losses" value={arena.losses ?? 0} />
            <Stat label="Survival" value={arena.survival_best ?? 0} />
          </div>
        </div>
      </motion.section>

      <section className="grid gap-4 md:grid-cols-2">
        {ARENA_MODES.map((m, i) => {
          const Icon = ICONS[m.icon as keyof typeof ICONS];
          return (
            <motion.button
              key={m.id}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() => navigate({ to: "/arena/$mode", params: { mode: m.id } })}
              className="glass-strong rounded-3xl p-6 text-left shadow-soft transition-shadow hover:shadow-glow"
            >
              <div className="flex items-center justify-between">
                <div className="grid h-12 w-12 place-items-center rounded-2xl gradient-primary shadow-glow">
                  <Icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold">{m.label}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{m.desc}</p>
            </motion.button>
          );
        })}
      </section>

      <section className="glass rounded-3xl p-6 shadow-soft">
        <h3 className="font-display text-lg font-bold">Tournament Bracket</h3>
        <p className="mt-1 text-sm text-muted-foreground">Defeat each AI archetype to advance. Difficulty scales each round.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {(data?.bracket ?? []).map((b) => (
            <div key={b.round} className="glass rounded-xl p-3 text-sm">
              <div className="font-semibold">Round {b.round}</div>
              <div className="text-muted-foreground">{b.title}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-2 md:grid-cols-5">
        {ARENA_RANKS.map((r) => (
          <div key={r.id} className={`glass rounded-2xl p-4 text-center shadow-soft ${rank.id === r.id ? "ring-2 ring-primary" : ""}`}>
            <div className={`mx-auto grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${r.color} shadow-glow`}>
              <Crown className="h-5 w-5 text-white" />
            </div>
            <div className="mt-2 text-sm font-semibold">{r.label}</div>
            <div className="text-xs text-muted-foreground">{r.min}+ pts</div>
          </div>
        ))}
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {!isLoading && (arena.wins ?? 0) === 0 && (arena.losses ?? 0) === 0 && (
        <Button onClick={() => { toast.message("Pick a mode above to begin"); }} className="rounded-full gradient-primary text-primary-foreground shadow-glow">
          Start your first match
        </Button>
      )}
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass rounded-2xl p-3 text-center shadow-soft">
      <div className="gradient-text font-display text-xl font-extrabold">{value}</div>
      <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
