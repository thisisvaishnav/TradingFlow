export type NodeKind = "TRIGGER" | "ACTION" | "NOTIFICATION";

export const normalizeNodeKind = (kind: unknown): NodeKind | null => {
  if (typeof kind !== "string") return null;
  const normalized = kind.toUpperCase();
  switch (normalized) {
    case "TRIGGER":
    case "ACTION":
    case "NOTIFICATION":
      return normalized;
    default:
      return null;
  }
};
