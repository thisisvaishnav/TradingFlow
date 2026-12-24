import { expect, test } from "bun:test";
import { normalizeNodeKind } from "./node-kind";

test("normalizes both API and legacy stored node kinds", () => {
  for (const [input, expected] of [
    ["trigger", "TRIGGER"], ["TRIGGER", "TRIGGER"],
    ["action", "ACTION"], ["ACTION", "ACTION"],
    ["notification", "NOTIFICATION"], ["NOTIFICATION", "NOTIFICATION"],
  ]) {
    expect(normalizeNodeKind(input)).toBe(expected);
  }
});

test("unknown or malformed kinds are not interpreted as valid nodes", () => {
  for (const input of ["", "unknown", null, undefined, 0, {}]) {
    expect(normalizeNodeKind(input)).toBeNull();
  }
});
