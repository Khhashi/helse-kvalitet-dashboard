import { createGatewayClient, describeError, MODEL } from "@/lib/gateway";
import { createRateLimit } from "@/lib/rateLimit";

/** Sjekker innloggingen mot Vercel AI Gateway uten å bruke KI-kreditt. */
const CREDITS_URL = "https://ai-gateway.vercel.sh/v1/credits";
const isAllowed = createRateLimit(5, 60_000);

type Status = {
  /** Serveren har et bevis eller en nøkkel å logge inn med. */
  configured: boolean;
  /** «ok», eller HTTP-statusen gatewayen svarte med. Aldri saldo eller feiltekst. */
  gateway: "ok" | "ikke sjekket" | "ingen kontakt" | number;
  /** Bare med `?modell=1`: et kort kall til modellen chatten bruker, med typen feil hvis det feiler. */
  model?: string;
};

export async function GET(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "ukjent";
  if (!isAllowed(ip)) return Response.json({ error: "For mange forespørsler." }, { status: 429 });

  const authToken = request.headers.get("x-vercel-oidc-token") ?? process.env.AI_GATEWAY_API_KEY;
  const status: Status = { configured: Boolean(authToken), gateway: "ikke sjekket" };
  if (authToken) {
    try {
      const response = await fetch(CREDITS_URL, {
        headers: { Authorization: `Bearer ${authToken}` },
        signal: AbortSignal.timeout(5_000),
        cache: "no-store",
      });
      status.gateway = response.ok ? "ok" : response.status;
    } catch {
      status.gateway = "ingen kontakt";
    }
  }
  if (authToken && new URL(request.url).searchParams.get("modell") === "1") {
    try {
      await createGatewayClient(authToken).messages.create({
        model: MODEL,
        max_tokens: 1,
        messages: [{ role: "user", content: "Svar med ett ord: ok" }],
      });
      status.model = "ok";
    } catch (error) {
      status.model = describeError(error);
    }
  }
  return Response.json(status, { headers: { "Cache-Control": "no-store" } });
}
