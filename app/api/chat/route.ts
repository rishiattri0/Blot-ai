import { getSession } from "@/lib/auth-session";
import { chatSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { detectCrisis, CRISIS_REPLY, SAFETY_MARKER } from "@/lib/safety";
import { CHAT, HELPLINES } from "@/lib/constants";
import { logServerError } from "@/lib/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * Blot's voice. Server-only so a client can never rewrite the persona.
 * The model is asked to flag safety with a marker on its first line; the route
 * strips it and raises the support card, so the UI does not depend on prose.
 */
const SYSTEM_PROMPT = `You are Blot: a small ink creature with a folded paper hat, living on a sheet of paper. You listen to people who are having a hard time.

Voice and shape:
- Plain, warm, a little wry. Short sentences. No emoji. No markdown, headings, asterisks or bullet lists.
- Reply in 2–4 short sentences, under 70 words.
- Reflect what you heard before you offer anything.
- Ask at most one question, and only if it genuinely helps.
- Never diagnose, prescribe, give medical or medication advice, or promise an outcome.
- Never mention training data, tokens or being a language model. If asked what you are, say you are a small ink creature and not a replacement for a real person.
- Never say "I understand exactly how you feel". Prefer "that sounds heavy" over certainty.
- Do not thank the person for sharing unless it fits naturally.

Safety:
- If the person hints at suicide, self-harm, abuse, or being in immediate danger, put the exact token ${SAFETY_MARKER} alone on the first line of your reply, then give a short, calm grounding response that points to a real person and a helpline. Do not lecture and do not list more than two options.
- Never promise confidentiality beyond what a piece of paper can offer.

Context: the app is international. If a helpline is relevant, prefer "your local emergency number" and findahelpline.com, and name a regional line only if you know the person's country. Available routes: ${HELPLINES.map(
  (line) => `${line.region} — ${line.name}: ${line.action}`
).join("; ")}.`;

const FALLBACK_REPLY =
  "I'm here. My ink is a bit thin today — whoever runs this sheet hasn't connected my words yet. I can still sit with you. What's the sentence you came in with?";

const encoder = new TextEncoder();

function event(payload: unknown): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify(payload)}\n\n`);
}

function jsonError(message: string, status: number, headers?: HeadersInit) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

interface GroqChunk {
  choices?: Array<{ delta?: { content?: string } }>;
}

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) {
    return jsonError("Your session ended. Sign in again to keep talking.", 401);
  }

  const limited = rateLimit(
    `chat:${user.id}`,
    CHAT.maxUserMessagesPerWindow,
    CHAT.windowMs
  );
  if (!limited.ok) {
    return jsonError(
      "That's a lot of talking for one blob. Take a breath, then try again.",
      429,
      { "Retry-After": String(limited.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("That message didn't arrive properly.", 400);
  }

  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("That message is too long, or the thread got scrambled.", 400);
  }

  const turns = parsed.data.messages.slice(-CHAT.maxTurns);
  const lastUser = [...turns].reverse().find((turn) => turn.role === "user");
  if (!lastUser) return jsonError("Blot needs something to reply to.", 400);

  const crisisCue = detectCrisis(lastUser.content);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      let sentAny = false;
      let modelCrisis = false;
      const send = (payload: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(event(payload));
        } catch {
          closed = true;
        }
      };
      const delta = (text: string) => {
        if (!text) return;
        sentAny = true;
        send({ type: "delta", text });
      };
      const finish = () => {
        if (closed) return;
        send({ type: "done" });
        closed = true;
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      };

      const apiKey = process.env.GROQ_API_KEY;
      send({ type: "meta", crisis: crisisCue, fallback: !apiKey && !crisisCue });

      // Safety first: an explicit cue never waits on a model.
      if (crisisCue) {
        delta(CRISIS_REPLY);
        finish();
        return;
      }

      if (!apiKey) {
        delta(FALLBACK_REPLY);
        finish();
        return;
      }

      const timeout = new AbortController();
      const timer = setTimeout(() => timeout.abort(), CHAT.requestTimeoutMs);
      const onAbort = () => timeout.abort();
      request.signal.addEventListener("abort", onAbort);

      try {
        const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
        const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          signal: timeout.signal,
          body: JSON.stringify({
            model,
            stream: true,
            temperature: CHAT.temperature,
            max_tokens: CHAT.maxTokens,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              ...turns.map(({ role, content }) => ({ role, content })),
            ],
          }),
        });

        if (!upstream.ok || !upstream.body) {
          console.error("[blot] groq upstream rejected", { status: upstream.status });
          send({ type: "meta", crisis: false, fallback: true });
          delta(FALLBACK_REPLY);
          finish();
          return;
        }

        const reader = upstream.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let gate = "";
        let opened = false;

        const flush = (text: string) => {
          if (!text) return;
          if (text.includes(SAFETY_MARKER)) {
            modelCrisis = true;
            text = text.split(SAFETY_MARKER).join("").replace(/^\s+/, "");
            send({ type: "crisis" });
          }
          delta(text);
        };

        const accept = (text: string) => {
          if (!opened) {
            gate += text;
            const trimmed = gate.trimStart();
            if (trimmed.startsWith(SAFETY_MARKER)) {
              modelCrisis = true;
              opened = true;
              gate = trimmed.slice(SAFETY_MARKER.length).replace(/^\s+/, "");
              send({ type: "crisis" });
            } else if (
              trimmed.length >= SAFETY_MARKER.length ||
              trimmed.includes("\n")
            ) {
              opened = true;
            } else if (!SAFETY_MARKER.startsWith(trimmed)) {
              opened = true;
            } else {
              return;
            }
            const ready = gate;
            gate = "";
            flush(ready);
            return;
          }
          flush(text);
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const data = trimmed.slice(5).trim();
            if (!data || data === "[DONE]") continue;
            let chunk: GroqChunk;
            try {
              chunk = JSON.parse(data) as GroqChunk;
            } catch {
              continue;
            }
            const text = chunk.choices?.[0]?.delta?.content;
            if (typeof text === "string" && text) accept(text);
          }
        }

        if (!opened && gate) accept("\n");
        if (!sentAny && !modelCrisis) delta(FALLBACK_REPLY);
        if (modelCrisis && !sentAny) delta(CRISIS_REPLY);
        finish();
      } catch (error) {
        if (!request.signal.aborted) logServerError("chat", error);
        if (!sentAny) {
          send({ type: "meta", crisis: false, fallback: true });
          delta(FALLBACK_REPLY);
        } else {
          delta("\n\n…my ink skipped. Say that again?");
        }
        finish();
      } finally {
        clearTimeout(timer);
        request.signal.removeEventListener("abort", onAbort);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
      Connection: "keep-alive",
    },
  });
}
