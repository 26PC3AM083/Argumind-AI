import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { rankFromPoints } from "@/lib/arena-constants";

const StartInput = z.object({
  mode: z.enum(["ranked", "tournament", "survival", "timed"]),
  difficulty: z.enum(["beginner", "intermediate", "advanced", "expert"]).optional(),
  round: z.number().int().min(1).max(20).optional(),
  topic: z.string().min(3).max(300).optional(),
  category: z.string().optional(),
  personality: z.string().optional(),
});

const SAMPLE_TOPICS = [
  { topic: "AI will replace most knowledge workers within 10 years", category: "Artificial Intelligence" },
  { topic: "Social media does more harm than good to democracy", category: "Politics" },
  { topic: "Universal Basic Income is necessary in an AI-driven economy", category: "Economics" },
  { topic: "Remote work is better than in-office for innovation", category: "Business" },
  { topic: "Cryptocurrencies will replace traditional banking", category: "Economics" },
  { topic: "Genetic engineering of humans should be permitted", category: "Ethics" },
  { topic: "Standardized testing should be abolished", category: "Education" },
  { topic: "Free will is an illusion", category: "Philosophy" },
];

const TOURNAMENT_BRACKET = [
  { round: 1, opponent: "teacher", difficulty: "beginner", title: "Quarterfinal — Friendly Teacher" },
  { round: 2, opponent: "journalist", difficulty: "intermediate", title: "Quarterfinal — Journalist" },
  { round: 3, opponent: "lawyer", difficulty: "intermediate", title: "Semifinal — Lawyer" },
  { round: 4, opponent: "scientist", difficulty: "advanced", title: "Semifinal — Scientist" },
  { round: 5, opponent: "ceo", difficulty: "advanced", title: "Final — CEO" },
  { round: 6, opponent: "professor", difficulty: "expert", title: "Grand Final — Oxford Professor" },
  { round: 7, opponent: "devil", difficulty: "expert", title: "Champion Match — Devil's Advocate" },
] as const;

export const getArenaConfig = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: arena } = await context.supabase.from("arena_stats").select("*").eq("user_id", context.userId).maybeSingle();
    return { arena, bracket: TOURNAMENT_BRACKET };
  });

export const startArenaDebate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => StartInput.parse(d))
  .handler(async ({ data, context }) => {
    let topic = data.topic;
    let category = data.category ?? "Custom Topic";
    let personality = data.personality ?? "professor";
    let difficulty = data.difficulty ?? "intermediate";
    let round = data.round ?? 1;

    if (data.mode === "tournament") {
      const entry = TOURNAMENT_BRACKET[Math.min(TOURNAMENT_BRACKET.length - 1, round - 1)];
      personality = entry.opponent;
      difficulty = entry.difficulty;
    }
    if (data.mode === "survival") {
      // ramp difficulty by round
      difficulty = round <= 1 ? "beginner" : round <= 3 ? "intermediate" : round <= 6 ? "advanced" : "expert";
      personality = ["teacher", "journalist", "lawyer", "scientist", "professor", "ceo", "devil"][Math.min(6, round - 1)];
    }
    if (data.mode === "timed") {
      difficulty = difficulty || "intermediate";
      personality = personality || "lawyer";
    }
    if (!topic) {
      const pick = SAMPLE_TOPICS[Math.floor(Math.random() * SAMPLE_TOPICS.length)];
      topic = pick.topic;
      category = pick.category;
    }
    const { data: row, error } = await context.supabase
      .from("debates")
      .insert({
        user_id: context.userId,
        topic, category, difficulty, personality,
        mode: data.mode, round,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row!.id };
  });

export const recordArenaResult = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    debateId: z.string().uuid(),
    won: z.boolean(),
    mode: z.enum(["ranked", "tournament", "survival", "timed"]),
    round: z.number().int().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: arena } = await context.supabase.from("arena_stats").select("*").eq("user_id", context.userId).maybeSingle();
    if (!arena) return { rank_points: 0, rank: "bronze" };
    const delta = data.won ? 25 : -10;
    const newPoints = Math.max(0, arena.rank_points + delta);
    const newRank = rankFromPoints(newPoints).id;
    const survivalBest =
      data.mode === "survival" && data.round && data.won
        ? Math.max(arena.survival_best ?? 0, data.round)
        : arena.survival_best;
    const prog =
      data.mode === "tournament"
        ? { ...((arena.tournament_progress as Record<string, unknown>) ?? {}), lastRound: data.round ?? 1, lastWon: data.won }
        : arena.tournament_progress;
    await context.supabase.from("arena_stats").update({
      rank_points: newPoints,
      current_rank: newRank,
      wins: arena.wins + (data.won ? 1 : 0),
      losses: arena.losses + (data.won ? 0 : 1),
      survival_best: survivalBest,
      tournament_progress: prog,
      updated_at: new Date().toISOString(),
    }).eq("user_id", context.userId);
    return { rank_points: newPoints, rank: newRank, delta };
  });
