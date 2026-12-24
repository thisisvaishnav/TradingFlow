import { executeEmail } from "./email.ts";
import { executeTelegram } from "./telegram.ts";

export type NotificationResult = {
  success: boolean;
  message: string;
};

export type NotificationHandler = (
  metadata: Record<string, unknown>,
) => Promise<NotificationResult>;

const notificationHandlers: Record<string, NotificationHandler> = {
  Email: executeEmail,
  Telegram: executeTelegram,
};

export const getNotificationHandler = (
  nodeType: string,
): NotificationHandler | null => {
  if (!Object.hasOwn(notificationHandlers, nodeType)) return null;
  return notificationHandlers[nodeType]!;
};
