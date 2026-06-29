import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { generateText, Output } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const EvalSchema = z.object({
  clarity: z.number().min(0).max(100),
  structure: z.number().min(0).max(100),
  confidence: z.number().min(0).max(100),
  persuasion: z.number().min(0).max(100),
  emotional_control: z.number().min(0).max(100),
  strengths: z.array(z.string()).max(5),
  improvements: z.array(z.string()).max(5),
  confidence_analysis: z.string(),
  improved_speech: z.string(),
});

export const evaluateSpeech = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    scenario: z.enum(["stage", "classroom", "conference", "debate_stage", "pitch"]),
    transcript: z.string().min(40).max(8000),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");
    const gw = createLovableAiGatewayProvider(key);
    const { output } = await generateText({
      model: gw("google/gemini-3-flash-preview"),
      output: Output.object({ schema: EvalSchema }),
      system: "You are a master public speaking coach. Score the SPEECH on clarity, structure, confidence, persuasion, and emotional control. Then provide a rewritten version that is sharper without changing the speaker's voice.",
      prompt: `Scenario: ${data.scenario}.\n\nSpeech:\n${data.transcript}`,
    });
    const overall = Math.round((output.clarity + output.structure + output.confidence + output.persuasion + output.emotional_control) / 5);
    const xp = Math.max(10, Math.round(overall / 2));
    const { data: row } = await context.supabase.from("speech_sessions").insert({
      user_id: context.userId,
      scenario: data.scenario,
      transcript: data.transcript,
      scores: { clarity: output.clarity, structure: output.structure, confidence: output.confidence, persuasion: output.persuasion, emotional_control: output.emotional_control },
      feedback: output,
      improved_speech: output.improved_speech,
      overall_score: overall,
    }).select("id").single();
    await context.supabase.rpc("award_self_xp", { _source: "speech", _amount: xp, _meta: { id: row?.id, overall } });
    if (overall >= 85) {
      await context.supabase.from("user_achievements")
        .upsert({ user_id: context.userId, code: "speech_master" }, { onConflict: "user_id,code" });
    }
    return { id: row?.id, overall, xp, evaluation: output };
  });

export const listSpeeches = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("speech_sessions").select("*").eq("user_id", context.userId)
      .order("created_at", { ascending: false }).limit(20);
    return data ?? [];
  });
