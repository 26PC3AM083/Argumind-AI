import { createFileRoute } from "@tanstack/react-router";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  type UIMessage,
} from "ai";
import { createClient } from "@supabase/supabase-js";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { buildSystemPrompt, PERSONALITIES } from "@/lib/debate-constants";

type Body = { debateId: string; messages: UIMessage[] };

function extractText(m: UIMessage | undefined): string {
  if (!m) return "";
  return (m.parts ?? []).map((p) => (p.type === "text" ? p.text : "")).join("");
}

function buildMockReply(opts: {
  personality: string;
  topic: string;
  userText: string;
  turn: number;
}) {
  const p =
    PERSONALITIES.find((x) => x.id === opts.personality) ?? PERSONALITIES[0];
  const openings = [
    `Interesting position on **"${opts.topic}"** — but let's stress-test it.`,
    `I hear you, though as a ${p.name} I have to push back.`,
    `That framing is tempting, but it papers over a real tension.`,
    `Fair opening — now for the harder question.`,
  ];
  const bodies = [
    `You've asserted a claim, but you haven't shown the mechanism. What causal chain actually links your premise to your conclusion? Without that, this reads as intuition dressed as argument.`,
    `Consider the counter-case: if your reasoning held universally, we'd expect to see it play out consistently in the real world. It doesn't. That asymmetry demands an explanation.`,
    `The strongest version of the opposite view says the trade-offs you're dismissing are precisely the ones that matter most at scale. Address those, not the weakest form of the objection.`,
    `Evidence, please. Not anecdote, not vibe — a concrete data point, a study, or a historical parallel we can actually interrogate.`,
  ];
  const closers = [
    `So — what's the *single strongest* piece of evidence you'd stake your position on?`,
    `Where exactly does your argument stop working, and why?`,
    `If I granted your premise, what follows that even *you* would find uncomfortable?`,
    `Convince me: what would change your mind, and has it happened?`,
  ];
  const pick = <T,>(arr: T[]) => arr[opts.turn % arr.length]!;
  return [
    pick(openings),
    "",
    pick(bodies),
    "",
    opts.userText.trim()
      ? `You said: *"${opts.userText.slice(0, 140)}${opts.userText.length > 140 ? "…" : ""}"* — but that claim rests on assumptions you haven't defended.`
      : `Open with your strongest claim and I'll respond in kind.`,
    "",
    pick(closers),
  ].join("\n");
}

export const Route = createFileRoute("/api/debate-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env.LOVABLE_API_KEY;

        const auth = request.headers.get("authorization") ?? "";
        const supabase = createClient(
          process.env.SUPABASE_URL!,
          process.env.SUPABASE_PUBLISHABLE_KEY!,
          {
            global: { headers: { Authorization: auth } },
            auth: { persistSession: false },
          },
        );
        const { data: userData, error: userErr } = await supabase.auth.getUser();
        if (userErr || !userData.user)
          return new Response("Unauthorized", { status: 401 });

        const { debateId, messages } = (await request.json()) as Body;
        if (!debateId || !Array.isArray(messages))
          return new Response("Bad request", { status: 400 });

        const { data: debate, error: dErr } = await supabase
          .from("debates")
          .select("*")
          .eq("id", debateId)
          .eq("user_id", userData.user.id)
          .single();
        if (dErr || !debate) return new Response("Not found", { status: 404 });

        // Persist latest user message
        const lastUser = messages[messages.length - 1];
        const lastUserText =
          lastUser?.role === "user" ? extractText(lastUser) : "";
        if (lastUser?.role === "user" && lastUserText.trim()) {
          await supabase.from("debate_messages").insert({
            debate_id: debateId,
            user_id: userData.user.id,
            role: "user",
            content: lastUserText,
          });
        }

        const priorAssistantCount = messages.filter(
          (m) => m.role === "assistant",
        ).length;

        const persistAssistant = async (text: string) => {
          if (!text.trim()) return;
          await supabase.from("debate_messages").insert({
            debate_id: debateId,
            user_id: userData.user.id,
            role: "assistant",
            content: text,
          });
        };

        const streamMock = () => {
          const text = buildMockReply({
            personality: debate.personality,
            topic: debate.topic,
            userText: lastUserText,
            turn: priorAssistantCount,
          });
          const stream = createUIMessageStream({
            originalMessages: messages,
            execute: async ({ writer }) => {
              const id = crypto.randomUUID();
              writer.write({ type: "start" });
              writer.write({ type: "start-step" });
              writer.write({ type: "text-start", id });
              const chunks = text.match(/[\s\S]{1,24}/g) ?? [text];
              for (const c of chunks) {
                writer.write({ type: "text-delta", id, delta: c });
                await new Promise((r) => setTimeout(r, 25));
              }
              writer.write({ type: "text-end", id });
              writer.write({ type: "finish-step" });
              writer.write({ type: "finish" });
              await persistAssistant(text);
            },
          });
          return createUIMessageStreamResponse({ stream });
        };

        if (!key) return streamMock();

        try {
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
            onError: (e) => {
              console.error("debate-chat streamText error", e);
            },
            onFinish: async ({ text }) => {
              await persistAssistant(text);
            },
          });
          return result.toUIMessageStreamResponse({
            originalMessages: messages,
            onError: (err) => {
              console.error("debate-chat toUIMessageStreamResponse error", err);
              return "The AI opponent is temporarily unavailable. Please try again.";
            },
          });
        } catch (err) {
          console.error("debate-chat fallback to mock:", err);
          return streamMock();
        }
      },
    },
  },
});
