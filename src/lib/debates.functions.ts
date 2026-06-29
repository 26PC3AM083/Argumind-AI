import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { generateText, Output } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const CreateInput = z.object({
  topic: z.string().min(3).max(300),
  category: z.string().min(1),
  difficulty: z.enum(["beginner", "intermediate", "advanced", "expert"]),
  personality: z.string().min(1),
  mode: z.enum(["practice", "ranked", "tournament", "survival", "timed"]).optional(),
  round: z.number().int().min(1).max(20).optional(),
});

export const createDebate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateInput.parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("debates")
      .insert({
        user_id: context.userId,
        topic: data.topic,
        category: data.category,
        difficulty: data.difficulty,
        personality: data.personality,
        mode: data.mode ?? "practice",
        round: data.round ?? null,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row!.id };
  });

export const listDebates = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("debates")
      .select("*")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getDebate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: debate, error } = await context.supabase
      .from("debates")
      .select("*")
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .single();
    if (error) throw new Error(error.message);
    const { data: messages } = await context.supabase
      .from("debate_messages")
      .select("*")
      .eq("debate_id", data.id)
      .order("created_at", { ascending: true });
    return { debate, messages: messages ?? [] };
  });

export const deleteDebate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("debates")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const EvalSchema = z.object({
  logic: z.object({
    score: z.number().min(0).max(100),
    strengths: z.array(z.string()).max(5),
    weaknesses: z.array(z.string()).max(5),
    tips: z.array(z.string()).max(5),
  }),
  communication: z.object({
    score: z.number().min(0).max(100),
    strengths: z.array(z.string()).max(5),
    corrections: z.array(z.string()).max(5),
    upgrades: z.array(z.string()).max(5),
  }),
  accuracy: z.object({
    score: z.number().min(0).max(100),
    issues: z.array(z.string()).max(5),
    verified: z.array(z.string()).max(5),
  }),
  mind_mirror: z.object({
    analytical: z.number().min(0).max(100),
    emotional: z.number().min(0).max(100),
    creative: z.number().min(0).max(100),
    reactive: z.number().min(0).max(100),
    summary: z.string(),
  }),
  best_argument: z.string(),
  weakest_argument: z.string(),
  mentor_summary: z.string(),
  next_focus: z.string(),
});

export const evaluateDebate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const { data: debate, error: dErr } = await context.supabase
      .from("debates").select("*").eq("id", data.id).eq("user_id", context.userId).single();
    if (dErr || !debate) throw new Error("Debate not found");

    const { data: messages } = await context.supabase
      .from("debate_messages").select("role, content")
      .eq("debate_id", data.id).order("created_at", { ascending: true });

    const transcript = (messages ?? []).map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n");

    const gateway = createLovableAiGatewayProvider(key);
    const { output } = await generateText({
      model: gateway("google/gemini-3-flash-preview"),
      output: Output.object({ schema: EvalSchema }),
      system: "You are a panel of three impartial debate judges plus a cognitive coach. Evaluate ONLY the USER's performance, not the AI opponent's. Be honest, specific, and constructive.",
      prompt: `Topic: ${debate.topic}\nDifficulty: ${debate.difficulty}\nPersonality (opponent): ${debate.personality}\n\nTranscript:\n${transcript}\n\nReturn structured evaluation.`,
    });

    const overall = Math.round((output.logic.score + output.communication.score + output.accuracy.score) / 3);
    const xpEarned = Math.max(10, Math.round(overall / 2));

    const won = overall >= 70;

    await context.supabase.from("debates").update({
      status: "completed",
      logic_score: output.logic.score,
      communication_score: output.communication.score,
      accuracy_score: output.accuracy.score,
      overall_score: overall,
      evaluation: output,
      won,
    }).eq("id", data.id);

    await context.supabase.from("practice_sessions").insert({
      user_id: context.userId,
      skill: "debate",
      topic: debate.topic,
      score: overall,
      xp_earned: xpEarned,
      feedback: output,
    });

    // XP + streak via security-definer RPC (also updates profile + streaks)
    await context.supabase.rpc("award_self_xp", {
      _source: "debate",
      _amount: xpEarned,
      _meta: { id: data.id, overall, mode: debate.mode },
    });

    // Arena rank update if competitive
    let rankDelta: { delta: number; rank: string; rank_points: number } | null = null;
    if (debate.mode && debate.mode !== "practice") {
      const { data: arena } = await context.supabase
        .from("arena_stats").select("*").eq("user_id", context.userId).maybeSingle();
      if (arena) {
        const delta = won ? 25 : -10;
        const newPoints = Math.max(0, arena.rank_points + delta);
        const { rankFromPoints } = await import("@/lib/arena-constants");
        const newRank = rankFromPoints(newPoints).id;
        const survivalBest = debate.mode === "survival" && debate.round && won
          ? Math.max(arena.survival_best ?? 0, debate.round) : arena.survival_best;
        await context.supabase.from("arena_stats").update({
          rank_points: newPoints,
          current_rank: newRank,
          wins: arena.wins + (won ? 1 : 0),
          losses: arena.losses + (won ? 0 : 1),
          survival_best: survivalBest,
          updated_at: new Date().toISOString(),
        }).eq("user_id", context.userId);
        rankDelta = { delta, rank: newRank, rank_points: newPoints };
      }
    }

    // Achievements
    const unlocks: string[] = [];
    const tryUnlock = async (code: string) => {
      const { error: e } = await context.supabase.from("user_achievements")
        .insert({ user_id: context.userId, code });
      if (!e) unlocks.push(code);
    };
    const { count: completedCount } = await context.supabase
      .from("debates").select("id", { count: "exact", head: true })
      .eq("user_id", context.userId).eq("status", "completed");
    if ((completedCount ?? 0) >= 1) await tryUnlock("first_debate");
    if (overall >= 90) await tryUnlock("perfect_score");
    if (output.logic.score >= 95) await tryUnlock("no_fallacies");
    const { count: winsCount } = await context.supabase
      .from("debates").select("id", { count: "exact", head: true })
      .eq("user_id", context.userId).eq("won", true);
    if ((winsCount ?? 0) >= 10) await tryUnlock("debate_winner_10");
    if (rankDelta?.rank === "diamond") await tryUnlock("arena_diamond");
    if (debate.mode === "survival" && debate.round && debate.round >= 5 && won) await tryUnlock("survival_5");
    // Streak achievements (read updated streak)
    const { data: streakRow } = await context.supabase
      .from("streaks").select("current").eq("user_id", context.userId).maybeSingle();
    if ((streakRow?.current ?? 0) >= 5) await tryUnlock("streak_5");
    if ((streakRow?.current ?? 0) >= 30) await tryUnlock("streak_30");

    return { overall, xpEarned, won, evaluation: output, rankDelta, unlocks };
  });
