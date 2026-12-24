import type { ExchangeAdapter } from "./index";

export const guardExchangeAdapter = (adapter: ExchangeAdapter): ExchangeAdapter =>
  async (metadata) => {
    if (process.env.LIVE_TRADING_ENABLED !== "true") {
      return {
        success: false,
        message: "Exchange actions are disabled; no order was submitted.",
      };
    }
    return adapter(metadata);
  };
