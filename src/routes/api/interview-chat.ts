import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createClient } from "@supabase/supabase-js";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { buildInterviewSystemPrompt } from "@/lib/interview-constants";

type Body = { interviewId: string; messages: UIMessage[] };

export const Route = createFileRoute("/api/interview-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });
        const auth = request.headers.get("authorization") ?? "";
        const supabase = createClient(
          process.env.SUPABASE_URL!,
          process.env.SUPABASE_PUBLISHABLE_KEY!,
          { global: { headers: { Authorization: auth } }, auth: { persistSession: false } },
        );
        const { data: userData, error: userErr } = await supabase.auth.getUser();
        if (userErr || !userData.user) return new Response("Unauthorized", { status: 401 });
        const uid = userData.user.id;

        const { interviewId, messages } = (await request.json()) as Body;
        if (!interviewId || !Array.isArray(messages)) return new Response("Bad request", { status: 400 });

        const { data: session, error: sErr } = await supabase
          .from("interview_sessions").select("*").eq("id", interviewId).eq("user_id", uid).single();
        if (sErr || !session) return new Response("Not found", { status: 404 });

        async function appendTranscript(role: "user" | "assistant", content: string) {
          const { data: cur } = await supabase
            .from("interview_sessions").select("transcript").eq("id", interviewId).eq("user_id", uid).single();
          const transcript = Array.isArray(cur?.transcript) ? cur!.transcript : [];
          transcript.push({ role, content, ts: new Date().toISOString() });
          await supabase.from("interview_sessions").update({ transcript }).eq("id", interviewId);
        }

        const last = messages[messages.length - 1];
        if (last?.role === "user") {
          const text = last.parts?.map((p) => (p.type === "text" ? p.text : "")).join("") ?? "";
          if (text.trim()) await appendTranscript("user", text);
        }

        const gateway = createLovableAiGatewayProvider(key);
        const result = streamText({
          model: gateway("google/gemini-3-flash-preview"),
          system: buildInterviewSystemPrompt(session.mode, session.role_target),
          messages: await convertToModelMessages(messages),
          onFinish: async ({ text }) => {
            if (text?.trim()) await appendTranscript("assistant", text);
          },
        });
        return result.toUIMessageStreamResponse({ originalMessages: messages });
      },
    },
  },
});
