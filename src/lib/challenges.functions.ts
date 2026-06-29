import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { generateText, Output } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const TopicSchema = z.object({
  topic: z.string(),
  category: z.string(),
  prompt: z.string(),
});

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

export const getTodayChallenge = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const date = todayDate();
    const { data: existing } = await context.supabase
      .from("daily_challenges").select("*").eq("date", date).maybeSingle();
    if (existing) {
      const { data: completion } = await context.supabase
        .from("user_daily_challenges")
        .select("*").eq("user_id", context.userId).eq("challenge_id", existing.id).maybeSingle();
      return { challenge: existing, completed: completion ?? null };
    }
    // Generate one
    const key = process.env.LOVABLE_API_KEY;
    let topic = "Argue: AI will be a net positive for education in the next decade";
    let category = "Education";
    let prompt = "Take a clear stance. Use at least one concrete example. Anticipate one counterargument.";
    if (key) {
      try {
        const gw = createLovableAiGatewayProvider(key);
        const { output } = await generateText({
          model: gw("google/gemini-3-flash-preview"),
          output: Output.object({ schema: TopicSchema }),
          system: "Generate a single, sharp daily debate challenge for a communication training app.",
          prompt: `Date: ${date}. Pick a current, intellectually interesting topic. Avoid repeats of obvious AI/social media takes if possible. Provide a topic statement, a category, and a 1-sentence framing prompt.`,
        });
        topic = output.topic;
        category = output.category;
        prompt = output.prompt;
      } catch { /* fall back to defaults */ }
    }
    const { data: row } = await context.supabase
      .from("daily_challenges")
      .insert({ date, topic, category, prompt, xp_bonus: 50 })
      .select("*").single();
    return { challenge: row, completed: null };
  });

export const completeChallenge = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ challengeId: z.string().uuid(), score: z.number().int().min(0).max(100).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("user_daily_challenges").upsert({
      user_id: context.userId, challenge_id: data.challengeId, score: data.score ?? null,
    }, { onConflict: "user_id,challenge_id" });
    await context.supabase.rpc("award_self_xp", { _source: "daily_challenge", _amount: 50, _meta: { challengeId: data.challengeId } });
    return { ok: true };
  });
