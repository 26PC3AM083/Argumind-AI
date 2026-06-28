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
    const { experimental_output: output } = await generateText({
      model: gateway("google/gemini-3-flash-preview"),
      experimental_output: Output.object({ schema: EvalSchema }),
      system: "You are a panel of three impartial debate judges plus a cognitive coach. Evaluate ONLY the USER's performance, not the AI opponent's. Be honest, specific, and constructive.",
      prompt: `Topic: ${debate.topic}\nDifficulty: ${debate.difficulty}\nPersonality (opponent): ${debate.personality}\n\nTranscript:\n${transcript}\n\nReturn structured evaluation.`,
    });

    const overall = Math.round((output.logic.score + output.communication.score + output.accuracy.score) / 3);
    const xpEarned = Math.max(10, Math.round(overall / 2));

    await context.supabase.from("debates").update({
      status: "completed",
      logic_score: output.logic.score,
      communication_score: output.communication.score,
      accuracy_score: output.accuracy.score,
      overall_score: overall,
      evaluation: output,
    }).eq("id", data.id);

    await context.supabase.from("practice_sessions").insert({
      user_id: context.userId,
      skill: "debate",
      topic: debate.topic,
      score: overall,
      xp_earned: xpEarned,
      feedback: output,
    });

    // Increment profile XP
    const { data: prof } = await context.supabase.from("profiles").select("xp, level").eq("id", context.userId).single();
    if (prof) {
      const newXp = (prof.xp ?? 0) + xpEarned;
      const newLevel = Math.max(1, Math.floor(newXp / 200) + 1);
      await context.supabase.from("profiles").update({ xp: newXp, level: newLevel }).eq("id", context.userId);
    }

    return { overall, xpEarned, evaluation: output };
  });
