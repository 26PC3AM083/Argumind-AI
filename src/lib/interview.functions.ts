import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { generateText, Output } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const CreateInput = z.object({
  mode: z.enum(["hr", "technical", "behavioral", "pitch"]),
  roleTarget: z.string().max(200).optional(),
});

export const createInterview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateInput.parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("interview_sessions")
      .insert({ user_id: context.userId, mode: data.mode, role_target: data.roleTarget ?? null, transcript: [] })
      .select("id").single();
    if (error) throw new Error(error.message);
    return { id: row!.id };
  });

export const getInterview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("interview_sessions").select("*").eq("id", data.id).eq("user_id", context.userId).single();
    if (error) throw new Error(error.message);
    return row;
  });

export const listInterviews = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("interview_sessions").select("*").eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    return data ?? [];
  });

const EvalSchema = z.object({
  interview_score: z.number().min(0).max(100),
  communication_score: z.number().min(0).max(100),
  confidence_score: z.number().min(0).max(100),
  weak_answers: z.array(z.object({ question: z.string(), why: z.string() })).max(5),
  improved_answers: z.array(z.object({ question: z.string(), suggested: z.string() })).max(5),
  summary: z.string(),
  next_focus: z.string(),
});

export const evaluateInterview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");
    const { data: row } = await context.supabase
      .from("interview_sessions").select("*").eq("id", data.id).eq("user_id", context.userId).single();
    if (!row) throw new Error("Interview not found");
    const transcript = ((row.transcript as Array<{ role: string; content: string }>) ?? [])
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n");
    const gw = createLovableAiGatewayProvider(key);
    const { output } = await generateText({
      model: gw("google/gemini-3-flash-preview"),
      output: Output.object({ schema: EvalSchema }),
      system: "You are a hiring panel evaluator. Score ONLY the CANDIDATE (user), not the interviewer. Be specific and constructive.",
      prompt: `Mode: ${row.mode}. Target role: ${row.role_target ?? "n/a"}.\n\nTranscript:\n${transcript}\n\nReturn structured evaluation.`,
    });
    const overall = Math.round((output.interview_score + output.communication_score + output.confidence_score) / 3);
    const xp = Math.max(10, Math.round(overall / 2));
    await context.supabase.from("interview_sessions").update({
      status: "completed",
      scores: { interview: output.interview_score, communication: output.communication_score, confidence: output.confidence_score },
      feedback: output,
      overall_score: overall,
    }).eq("id", data.id);
    await context.supabase.rpc("award_self_xp", { _source: "interview", _amount: xp, _meta: { id: data.id, overall } });
    if (overall >= 85) {
      await context.supabase.from("user_achievements")
        .upsert({ user_id: context.userId, code: "interview_ace" }, { onConflict: "user_id,code" });
    }
    return { overall, xp, evaluation: output };
  });

export const appendInterviewMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    role: z.enum(["user", "assistant"]),
    content: z.string().min(1).max(8000),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row } = await context.supabase
      .from("interview_sessions").select("transcript").eq("id", data.id).eq("user_id", context.userId).single();
    const transcript = Array.isArray(row?.transcript) ? row!.transcript : [];
    transcript.push({ role: data.role, content: data.content, ts: new Date().toISOString() });
    await context.supabase.from("interview_sessions").update({ transcript }).eq("id", data.id);
    return { ok: true };
  });
