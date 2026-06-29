import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { generateText, Output } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const PathSchema = z.object({
  weeks: z.array(z.object({
    week: z.number().int(),
    title: z.string(),
    focus: z.string(),
    objectives: z.array(z.string()).max(4),
    practice: z.array(z.string()).max(3),
  })).length(5),
});

const FALLBACK = {
  weeks: [
    { week: 1, title: "Basics of Argumentation", focus: "Claims, evidence, warrants", objectives: ["Distinguish claim vs evidence", "Identify common fallacies", "State a thesis clearly"], practice: ["Beginner debate × 3", "Daily challenge"] },
    { week: 2, title: "Evidence Building", focus: "Sourcing and citing", objectives: ["Cite stats correctly", "Use comparisons", "Tie evidence to thesis"], practice: ["Intermediate debate × 3"] },
    { week: 3, title: "Counterargument Skills", focus: "Steelman and rebut", objectives: ["Steelman opposing view", "Identify weakest premise", "Concede and pivot"], practice: ["Lawyer opponent × 2"] },
    { week: 4, title: "Public Speaking", focus: "Clarity and structure", objectives: ["Open with a hook", "Use signposting", "Land a clear close"], practice: ["Speech Lab × 2"] },
    { week: 5, title: "Advanced Debate Strategy", focus: "Framing and reframing", objectives: ["Set the frame first", "Redirect under pressure", "Win the last word"], practice: ["Expert debate × 2", "Tournament run"] },
  ],
};

export const getOrGenerateLearningPath = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ regenerate: z.boolean().optional() }).parse(d ?? {}))
  .handler(async ({ data, context }) => {
    const uid = context.userId;
    if (!data.regenerate) {
      const { data: existing } = await context.supabase.from("learning_paths").select("*").eq("user_id", uid).maybeSingle();
      if (existing) return existing;
    }
    const { data: prefs } = await context.supabase.from("user_preferences").select("*").eq("user_id", uid).maybeSingle();
    const key = process.env.LOVABLE_API_KEY;
    let plan = FALLBACK;
    if (key) {
      try {
        const gw = createLovableAiGatewayProvider(key);
        const { output } = await generateText({
          model: gw("google/gemini-3-flash-preview"),
          output: Output.object({ schema: PathSchema }),
          system: "You are a debate and communication coach. Generate a 5-week personalized learning roadmap.",
          prompt: `User focus skill: ${prefs?.focus_skill ?? "communication"}. Confidence: ${prefs?.confidence_level ?? "intermediate"}. Produce exactly 5 weeks, each with a sharp focus, 3-4 objectives, and 2-3 concrete practice actions referencing debates, daily challenges, or speech practice.`,
        });
        plan = output;
      } catch { /* fallback */ }
    }
    const { data: saved } = await context.supabase.from("learning_paths").upsert({
      user_id: uid, week_plan: plan, current_week: 1, generated_at: new Date().toISOString(),
    }, { onConflict: "user_id" }).select("*").single();
    return saved;
  });

export const advanceWeek = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(() => ({}))
  .handler(async ({ context }) => {
    const { data: cur } = await context.supabase.from("learning_paths").select("*").eq("user_id", context.userId).maybeSingle();
    const next = Math.min(5, (cur?.current_week ?? 1) + 1);
    await context.supabase.from("learning_paths").update({ current_week: next }).eq("user_id", context.userId);
    return { current_week: next };
  });
