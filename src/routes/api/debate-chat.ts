import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createClient } from "@supabase/supabase-js";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { buildSystemPrompt } from "@/lib/debate-constants";

type Body = { debateId: string; messages: UIMessage[] };

export const Route = createFileRoute("/api/debate-chat")({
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

        const { debateId, messages } = (await request.json()) as Body;
        if (!debateId || !Array.isArray(messages)) return new Response("Bad request", { status: 400 });

        const { data: debate, error: dErr } = await supabase
          .from("debates")
          .select("*")
          .eq("id", debateId)
          .eq("user_id", userData.user.id)
          .single();
        if (dErr || !debate) return new Response("Not found", { status: 404 });

        // Persist the latest user message (last entry from UIMessage[])
        const last = messages[messages.length - 1];
        if (last?.role === "user") {
          const text = last.parts
            ?.map((p) => (p.type === "text" ? p.text : ""))
            .join("") ?? "";
          if (text.trim()) {
            await supabase.from("debate_messages").insert({
              debate_id: debateId,
              user_id: userData.user.id,
              role: "user",
              content: text,
            });
          }
        }

        const gateway = createLovableAiGatewayProvider(key);
        const result = streamText({
          model: gateway("google/gemini-3-flash-preview"),
          system: buildSystemPrompt({
            topic: debate.topic,
            category: debate.category,
            difficulty: debate.difficulty,
            personality: debate.personality,
          }),
          messages: await convertToModelMessages(messages),
          onFinish: async ({ text }) => {
            if (text?.trim()) {
              await supabase.from("debate_messages").insert({
                debate_id: debateId,
                user_id: userData.user.id,
                role: "assistant",
                content: text,
              });
            }
          },
        });

        return result.toUIMessageStreamResponse({ originalMessages: messages });
      },
    },
  },
});
