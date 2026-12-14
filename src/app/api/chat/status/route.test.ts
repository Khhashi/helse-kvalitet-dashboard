import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { create } = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    static APIError = class extends Error {
      status = 403;
      error = {
        error: {
          type: "no_providers_available",
          message: "hemmelig",
          param: { name: "RestrictedModelsError" },
        },
      };
    };
    messages = { create };
  },
}));

import Anthropic from "@anthropic-ai/sdk";
import { GET } from "./route";

let ip = 0;
const get = (headers: Record<string, string> = {}, query = "") =>
  GET(
    new Request(`http://localhost/api/chat/status${query}`, {
      headers: { "x-forwarded-for": `status-${ip}`, ...headers },
    }),
  );
const fetchMock = vi.fn();

beforeEach(() => {
  ip += 1;
  vi.stubEnv("AI_GATEWAY_API_KEY", "lokal");
  vi.stubGlobal("fetch", fetchMock.mockReset().mockResolvedValue(new Response("{}")));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("GET /api/chat/status", () => {
  it("sier fra når innloggingen virker, uten å vise saldoen", async () => {
    fetchMock.mockResolvedValue(Response.json({ balance: "12.34" }));
    const response = await get({ "x-vercel-oidc-token": "bevis" });
    expect(await response.json()).toEqual({ configured: true, gateway: "ok" });
    expect(fetchMock.mock.calls[0][1].headers).toEqual({ Authorization: "Bearer bevis" });
  });

  it("viser statusen når gatewayen avviser", async () => {
    fetchMock.mockResolvedValue(new Response("access_denied", { status: 403 }));
    const body = await (await get()).text();
    expect(JSON.parse(body)).toEqual({ configured: true, gateway: 403 });
    expect(body).not.toContain("access_denied");
  });

  it("sier fra når nøkkelen mangler, og når gatewayen ikke svarer", async () => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    expect(await (await get()).json()).toEqual({ configured: false, gateway: "ikke sjekket" });
    expect(fetchMock).not.toHaveBeenCalled();
    vi.stubEnv("AI_GATEWAY_API_KEY", "lokal");
    fetchMock.mockRejectedValue(new Error("nede"));
    expect(await (await get()).json()).toEqual({ configured: true, gateway: "ingen kontakt" });
  });

  it("tester modellen bare når man ber om det, og viser bare typen feil", async () => {
    create.mockReset().mockResolvedValue({ content: [] });
    expect(await (await get()).json()).not.toHaveProperty("model");
    expect(create).not.toHaveBeenCalled();
    ip += 1;
    expect(await (await get({}, "?modell=1")).json()).toMatchObject({ model: "ok" });
    expect(create.mock.lastCall?.[0]).toMatchObject({ max_tokens: 1 });
    ip += 1;
    const MockApiError = Anthropic.APIError as unknown as new (message: string) => Error;
    create.mockRejectedValue(new MockApiError("hemmelig"));
    const body = await (await get({}, "?modell=1")).text();
    expect(JSON.parse(body).model).toBe("403 no_providers_available RestrictedModelsError");
    expect(body).not.toContain("hemmelig");
  });

  it("stopper etter fem sjekker i minuttet", async () => {
    for (let count = 0; count < 5; count += 1) expect((await get()).status).toBe(200);
    expect((await get()).status).toBe(429);
  });
});
