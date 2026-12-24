import { afterEach, expect, test } from "bun:test";
import { guardExchangeAdapter } from "./execution-policy";

const original = process.env.LIVE_TRADING_ENABLED;
afterEach(() => {
  if (original === undefined) delete process.env.LIVE_TRADING_ENABLED;
  else process.env.LIVE_TRADING_ENABLED = original;
});

const metadata = { type: "LONG" as const, qty: 1, symbol: "BTC" };

test("exchange action cannot call its adapter unless explicitly enabled", async () => {
  let calls = 0;
  const guarded = guardExchangeAdapter(async () => {
    calls++;
    return { success: true, message: "fixture", orderId: "fixture" };
  });
  for (const flag of [undefined, "", "false", "TRUE", "1"]) {
    if (flag === undefined) delete process.env.LIVE_TRADING_ENABLED;
    else process.env.LIVE_TRADING_ENABLED = flag;
    expect(await guarded(metadata)).toEqual({
      success: false,
      message: "Exchange actions are disabled; no order was submitted.",
    });
  }
  expect(calls).toBe(0);
});

test("explicit opt-in preserves the adapter contract (in-memory fake only)", async () => {
  process.env.LIVE_TRADING_ENABLED = "true";
  const guarded = guardExchangeAdapter(async (input) => {
    expect(input).toEqual(metadata);
    return { success: true, message: "fixture", orderId: "fixture" };
  });
  expect(await guarded(metadata)).toEqual({
    success: true, message: "fixture", orderId: "fixture",
  });
});
