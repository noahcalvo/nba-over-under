import { afterEach, describe, expect, it, vi } from "vitest";
import { sendJson } from "./send-json";

afterEach(() => vi.unstubAllGlobals());

/** A server that never answers: the request ends only when its signal does. */
function silentServer() {
  vi.stubGlobal(
    "fetch",
    (_url: string, init: RequestInit) =>
      new Promise((_, reject) => init.signal?.addEventListener("abort", () => reject(init.signal?.reason))),
  );
}

describe("sendJson", () => {
  it("gives up after the timeout, as a failure with no server code", async () => {
    silentServer();
    const result = await sendJson("/api/x", "PUT", { a: 1 }, { timeoutMs: 20 });
    expect(result).toEqual({ ok: false, message: "Couldn't reach the server. Try again." });
  });

  it("waits as long as it takes without one", async () => {
    let signal: AbortSignal | null | undefined;
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      signal = init.signal;
      return new Response(JSON.stringify({ a: 1 }));
    });
    expect(await sendJson("/api/x", "PUT")).toEqual({ ok: true, data: { a: 1 } });
    expect(signal).toBeUndefined();
  });
});
