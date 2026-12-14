import Anthropic from "@anthropic-ai/sdk";

/** Vercel AI Gateway tar imot Claude-kall uten egen nøkkel hos Anthropic. */
export const GATEWAY_URL = "https://ai-gateway.vercel.sh";
export const MODEL = "anthropic/claude-haiku-5.5";

/** Samme klient for chatten og statussjekken, så sjekken tester det chatten faktisk bruker. */
export function createGatewayClient(authToken: string): Anthropic {
  return new Anthropic({
    apiKey: null,
    authToken,
    baseURL: GATEWAY_URL,
    timeout: 25_000,
    maxRetries: 0,
  });
}

/** Typen feil uten feiltekst, så loggen og statussjekken aldri viser spørsmål eller nøkler. */
export function describeError(error: unknown): string {
  if (error instanceof Anthropic.APIError) {
    // Bare faste koder fra gatewayen, som «access_denied». Aldri meldingsteksten.
    const body = error.error as
      { error?: { type?: unknown; param?: { name?: unknown } } } | undefined;
    const codes = [body?.error?.type, body?.error?.param?.name].filter(
      (code): code is string => typeof code === "string" && /^[\w-]{1,60}$/.test(code),
    );
    return [error.status ?? "uten status", ...codes].join(" ");
  }
  return error instanceof Error ? error.name : "ukjent";
}
