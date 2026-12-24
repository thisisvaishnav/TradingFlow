import type { NotificationResult } from "./index";

type SendRequest = (url: string, init: RequestInit) => Promise<Response>;

export const executeTelegram = async (
  metadata: Record<string, unknown>,
  send: SendRequest = fetch,
): Promise<NotificationResult> => {
  const { botToken, chatId, message } = metadata;
  if (
    typeof botToken !== "string" || !/^\d+:[A-Za-z0-9_-]+$/.test(botToken) ||
    typeof chatId !== "string" || !chatId.trim() ||
    typeof message !== "string" || !message.trim() || message.length > 4096
  ) {
    return { success: false, message: "Telegram: valid bot token, chat ID and message are required" };
  }

  try {
    const response = await send(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId.trim(), text: message }),
        signal: AbortSignal.timeout(10_000),
        redirect: "error",
      },
    );
    if (!response.ok) {
      return { success: false, message: `Telegram request failed (HTTP ${response.status})` };
    }
    const result = await response.json() as { ok?: boolean };
    if (result?.ok !== true) {
      return { success: false, message: "Telegram rejected the message" };
    }
    return { success: true, message: "Telegram message sent" };
  } catch {
    // The request URL contains a credential; never return or log transport errors verbatim.
    return { success: false, message: "Telegram request failed" };
  }
};
