import { expect, test } from "bun:test";
import { executeTelegram } from "./telegram";

const metadata = {
  botToken: "12345:test_fake_token",
  chatId: "123",
  message: "test message",
};

test("sends the expected Telegram message via the injected test transport", async () => {
  let called = false;
  const result = await executeTelegram(metadata, async (url, init) => {
    called = true;
    expect(url).toBe("https://api.telegram.org/bot12345:test_fake_token/sendMessage");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ chat_id: "123", text: "test message" });
    expect(init.redirect).toBe("error");
    return Response.json({ ok: true, result: { message_id: 1 } });
  });
  expect(called).toBe(true);
  expect(result).toEqual({ success: true, message: "Telegram message sent" });
});

test("invalid configuration never calls the transport", async () => {
  for (const payload of [
    { ...metadata, botToken: "invalid/token" },
    { ...metadata, chatId: "" },
    { ...metadata, message: "" },
    { ...metadata, message: 42 },
  ]) {
    expect((await executeTelegram(payload, async () => {
      throw new Error("transport must not be called");
    })).message).toBe("Telegram: valid bot token, chat ID and message are required");
  }
});

test("API and network errors do not leak credentials", async () => {
  for (const transport of [
    async () => Response.json({ ok: false, description: metadata.botToken }, { status: 401 }),
    async () => Response.json({ ok: false }),
    async () => { throw new Error(metadata.botToken); },
  ]) {
    const result = await executeTelegram(metadata, transport);
    expect(result.success).toBe(false);
    expect(result.message).not.toContain(metadata.botToken);
  }
});
