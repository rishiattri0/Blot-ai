import type { ChatTurn } from "@/lib/validation";

export class ChatRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ChatRequestError";
    this.status = status;
  }
}

export interface StreamHandlers {
  onDelta: (text: string) => void;
  onCrisis: () => void;
  onMeta?: (meta: { crisis: boolean; fallback: boolean }) => void;
}

type ServerEvent =
  | { type: "meta"; crisis: boolean; fallback?: boolean }
  | { type: "delta"; text: string }
  | { type: "crisis" }
  | { type: "done" };

function readEvent(block: string, handlers: StreamHandlers): void {
  for (const line of block.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) continue;
    const raw = trimmed.slice(5).trim();
    if (!raw) continue;

    let parsed: ServerEvent;
    try {
      parsed = JSON.parse(raw) as ServerEvent;
    } catch {
      continue;
    }

    if (parsed.type === "delta" && typeof parsed.text === "string") {
      handlers.onDelta(parsed.text);
    } else if (parsed.type === "crisis") {
      handlers.onCrisis();
    } else if (parsed.type === "meta") {
      handlers.onMeta?.({ crisis: Boolean(parsed.crisis), fallback: Boolean(parsed.fallback) });
    }
  }
}

export async function streamReply(
  messages: ChatTurn[],
  handlers: StreamHandlers,
  signal?: AbortSignal
): Promise<void> {
  const response = await fetch("/api/chat", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal,
  });

  if (!response.ok || !response.body) {
    let message = "Blot couldn't answer just now.";
    try {
      const data = (await response.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      /* keep the generic line */
    }
    throw new ChatRequestError(message, response.status);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let boundary = buffer.indexOf("\n\n");
    while (boundary >= 0) {
      const block = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      readEvent(block, handlers);
      boundary = buffer.indexOf("\n\n");
    }
  }

  if (buffer.trim()) readEvent(buffer, handlers);
}
