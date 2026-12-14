import Anthropic from "@anthropic-ai/sdk";
import { buildSystemPrompt, parseMessages } from "@/lib/chat";
import { getAllData, getIndicators } from "@/lib/data";
import { createRateLimit } from "@/lib/rateLimit";

export const maxDuration = 30;

/** Vercel AI Gateway tar imot Claude-kall uten egen nøkkel hos Anthropic. */
const GATEWAY_URL = "https://ai-gateway.vercel.sh";
const MAX_BODY_LENGTH = 30_000;
const isAllowed = createRateLimit(10, 60_000);
const system = buildSystemPrompt(getAllData(), getIndicators());

const fail = (status: number, error: string) => Response.json({ error }, { status });

/**
 * Nye nettlesere sender `Sec-Fetch-Site`. Eldre, som Safari før iOS 16.4, gjør det ikke. Da må
 * `Origin` peke på samme vert som forespørselen.
 */
function isSameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site !== null) return site === "same-origin";
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  // På Vercel får hver forespørsel et kortlivet bevis for prosjektet. Nøkkelen er bare for lokal kjøring.
  const authToken = request.headers.get("x-vercel-oidc-token") ?? process.env.AI_GATEWAY_API_KEY;
  if (!authToken) return fail(503, "Assistenten er ikke satt opp.");

  // Nettlesere setter denne selv, så andre nettsider kan ikke bruke ruten gjennom brukerne sine.
  if (!isSameOrigin(request)) return fail(403, "Ikke tillatt.");

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "ukjent";
  if (!isAllowed(ip)) return fail(429, "For mange spørsmål. Vent et minutt.");

  const body = await request.text();
  if (body.length > MAX_BODY_LENGTH) return fail(413, "For langt spørsmål.");
  let messages;
  try {
    messages = parseMessages(JSON.parse(body));
  } catch {
    messages = null;
  }
  if (!messages) return fail(400, "Ugyldig spørsmål.");

  try {
    const client = new Anthropic({
      apiKey: null,
      authToken,
      baseURL: GATEWAY_URL,
      timeout: 25_000,
      maxRetries: 0,
    });
    const answer = await client.messages.create({
      model: "anthropic/claude-haiku-5.5",
      max_tokens: 1024,
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      messages,
    });
    const text = answer.content
      .map((block) => (block.type === "text" ? block.text : ""))
      .join("")
      .trim();
    return text ? Response.json({ text }) : fail(502, "Fikk ikke svar.");
  } catch (error) {
    // Logger bare typen feil, aldri spørsmålet eller beviset.
    console.error(
      "Claude svarte ikke:",
      error instanceof Anthropic.APIError
        ? `${error.status ?? "uten status"} ${error.constructor.name}`
        : error instanceof Error
          ? error.name
          : "ukjent",
    );
    return fail(502, "Fikk ikke svar.");
  }
}
