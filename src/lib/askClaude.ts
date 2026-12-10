import type { ChatMessage } from "@/lib/chat";

/** Nøkkelen ligger bare på serveren, så nettleseren spør vår egen rute. */
export async function askClaude(messages: ChatMessage[]): Promise<string> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Chat svarte ${response.status}`);
  const { text } = (await response.json()) as { text: string };
  return text;
}
