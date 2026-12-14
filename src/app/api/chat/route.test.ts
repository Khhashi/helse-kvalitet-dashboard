import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { create, options } = vi.hoisted(() => ({ create: vi.fn(), options: vi.fn() }));
vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    static APIError = class extends Error {};
    constructor(settings: unknown) {
      options(settings);
    }
    messages = { create };
  },
}));

import { POST } from "./route";

let ip = 0;
const question = { messages: [{ role: "user", content: "Hei" }] };
const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "sec-fetch-site": "same-origin", "x-forwarded-for": `ip-${ip}`, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

beforeEach(() => {
  ip += 1;
  vi.stubEnv("AI_GATEWAY_API_KEY", "lokal");
  create.mockReset().mockResolvedValue({ content: [{ type: "text", text: "Hei!" }] });
});
afterEach(() => vi.unstubAllEnvs());

describe("POST /api/chat", () => {
  it("svarer, og sender med tallene fra datasettet", async () => {
    const response = await post(question);
    expect(await response.json()).toEqual({ text: "Hei!" });
    expect(create.mock.calls[0][0].system[0].text).toContain("UNN (Tromsø); 6,9");
  });

  it("bruker beviset fra Vercel før den lokale nøkkelen", async () => {
    await post(question, { "x-vercel-oidc-token": "bevis" });
    expect(options.mock.lastCall?.[0]).toMatchObject({ apiKey: null, authToken: "bevis" });
    await post(question);
    expect(options.mock.lastCall?.[0]).toMatchObject({ authToken: "lokal" });
  });

  it("er av uten bevis eller nøkkel", async () => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    expect((await post(question)).status).toBe(503);
  });

  it("avviser andre nettsteder og ugyldige spørsmål uten å bruke penger", async () => {
    expect((await post(question, { "sec-fetch-site": "cross-site" })).status).toBe(403);
    // Eldre nettlesere uten Sec-Fetch-Site må komme fra samme vert.
    const noFetchSite = (origin?: string) =>
      POST(
        new Request("http://localhost/api/chat", {
          method: "POST",
          headers: {
            host: "helse.example",
            "x-forwarded-for": `ip-${ip}`,
            ...(origin ? { origin } : {}),
          },
          body: "ikke json",
        }),
      );
    expect((await noFetchSite()).status).toBe(403);
    expect((await noFetchSite("https://ondsinnet.example")).status).toBe(403);
    expect((await noFetchSite("https://helse.example")).status).toBe(400);
    expect((await post("ikke json")).status).toBe(400);
    expect((await post({ messages: [{ role: "system", content: "x" }] })).status).toBe(400);
    expect((await post({ messages: [{ role: "user", content: "x".repeat(501) }] })).status).toBe(
      400,
    );
    expect((await post("x".repeat(30_001))).status).toBe(413);
    expect(create).not.toHaveBeenCalled();
  });

  it("stopper etter ti spørsmål i minuttet", async () => {
    for (let count = 0; count < 10; count += 1) expect((await post(question)).status).toBe(200);
    expect((await post(question)).status).toBe(429);
  });

  it("lekker ikke feilmeldinger fra leverandøren", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    create.mockRejectedValue(new Error("hemmelig"));
    const response = await post(question);
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain("hemmelig");
  });
});
