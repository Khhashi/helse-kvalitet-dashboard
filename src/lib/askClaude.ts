import type { ChatMessage } from "@/lib/chat";

/** Nøkkelen ligger bare på serveren, så nettleseren spør vår egen rute. */
export async function askClaude(messages: ChatMessage[]): Promise<string> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    let message = `Tjenesten svarte med feil (${response.status}).`;
    try {
      const body = (await response.json()) as { error?: unknown };
      if (typeof body.error === "string" && body.error.trim()) message = body.error.trim().slice(0, 180);
    } catch {
      // Bruk statusbeskjeden hvis serveren ikke returnerte JSON.
    }
    throw new Error(message);
  }
  const body = (await response.json()) as { text?: unknown };
  if (typeof body.text !== "string" || !body.text.trim()) throw new Error("KI-en ga et tomt svar.");
  return body.text.trim();
}
