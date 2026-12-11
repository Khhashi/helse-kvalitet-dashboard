import { afterEach, describe, expect, it, vi } from "vitest";
import type { ChatMessage } from "./chat";
import { askClaude } from "./askClaude";

const messages: ChatMessage[] = [{ role: "user", content: "smerter i Bergen" }];

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("askClaude", () => {
  it("returnerer teksten fra et gyldig svar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ text: "Tallene viser ..." })));

    await expect(askClaude(messages)).resolves.toBe("Tallene viser ...");
  });

  it("viser en trygg feilmelding fra API-et", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({ error: "Assistenten er ikke satt opp." }, { status: 503 }),
      ),
    );

    await expect(askClaude(messages)).rejects.toThrow("Assistenten er ikke satt opp.");
  });

  it("bruker statuskode hvis feilsvaret ikke er JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("feil", { status: 429 })));

    await expect(askClaude(messages)).rejects.toThrow("feil (429)");
  });

  it("avviser et tomt eller ugyldig svar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ text: " " })));

    await expect(askClaude(messages)).rejects.toThrow("KI-en ga et tomt svar.");
  });



  it("sender samtalen til vår egen rute med POST", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ text: "Svar" }));
    vi.stubGlobal("fetch", fetchMock);

    await askClaude(messages);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/chat",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it("begrenser lengden på feilmeldinger fra API-et", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ error: "x".repeat(500) }, { status: 503 })),
    );

    await expect(askClaude(messages)).rejects.toThrow("x".repeat(180));
  });
});
