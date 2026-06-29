import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const getGamificationSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const uid = context.userId;
    const [{ data: profile }, { data: streak }, { data: arena }, { data: unlocks }, { data: allAch }, { count: debateCount }] = await Promise.all([
      context.supabase.from("profiles").select("xp, level, streak, display_name").eq("id", uid).maybeSingle(),
      context.supabase.from("streaks").select("*").eq("user_id", uid).maybeSingle(),
      context.supabase.from("arena_stats").select("*").eq("user_id", uid).maybeSingle(),
      context.supabase.from("user_achievements").select("code, unlocked_at").eq("user_id", uid),
      context.supabase.from("achievements").select("*").order("xp_reward", { ascending: true }),
      context.supabase.from("debates").select("id", { count: "exact", head: true }).eq("user_id", uid),
    ]);
    return {
      profile: profile ?? { xp: 0, level: 1, streak: 0, display_name: null },
      streak: streak ?? { current: 0, longest: 0, shields: 1, last_active_date: null },
      arena: arena ?? { rank_points: 0, wins: 0, losses: 0, current_rank: "bronze", survival_best: 0, tournament_progress: {} },
      achievements: allAch ?? [],
      unlocked: unlocks ?? [],
      totalDebates: debateCount ?? 0,
    };
  });

export const getXpHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const { data } = await context.supabase
      .from("xp_events")
      .select("amount, created_at, source")
      .eq("user_id", context.userId)
      .gte("created_at", since)
      .order("created_at", { ascending: true });
    return data ?? [];
  });

export const claimStreakShield = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(() => ({}))
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("streaks").select("*").eq("user_id", context.userId).maybeSingle();
    if (!data) return { ok: false };
    if (data.shields >= 1) return { ok: true, shields: data.shields };
    await context.supabase.from("streaks").update({ shields: 1 }).eq("user_id", context.userId);
    return { ok: true, shields: 1 };
  });

export const getDebateInsights = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: debates } = await context.supabase
      .from("debates")
      .select("overall_score, logic_score, communication_score, accuracy_score, won, status, created_at, evaluation")
      .eq("user_id", context.userId)
      .eq("status", "completed")
      .order("created_at", { ascending: true });
    const list = debates ?? [];
    const wins = list.filter((d) => d.won).length;
    const losses = list.filter((d) => d.won === false).length;
    const winRate = list.length ? Math.round((wins / list.length) * 100) : 0;
    const recent = list.slice(-5);
    const recentAvg = recent.length
      ? Math.round(recent.reduce((s, d) => s + (d.overall_score ?? 0), 0) / recent.length)
      : 0;
    const earlier = list.slice(0, Math.max(0, list.length - 5));
    const earlierAvg = earlier.length
      ? Math.round(earlier.reduce((s, d) => s + (d.overall_score ?? 0), 0) / earlier.length)
      : 0;
    const velocity = recentAvg - earlierAvg;
    return { debates: list, wins, losses, winRate, recentAvg, velocity };
  });

void z;
