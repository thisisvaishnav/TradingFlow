import { afterEach, expect, test } from "bun:test";
import { randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import type { Response } from "express";
import { authenticateToken, createToken, type AuthenticatedRequest } from "./auth-middleware";

const originalSecret = process.env.JWT_SECRET;
const secret = randomBytes(32).toString("hex");
afterEach(() => {
  if (originalSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalSecret;
});

const authenticate = (token: string) => {
  const req = { headers: { authorization: `Bearer ${token}` } } as AuthenticatedRequest;
  let status = 200;
  let nextCalled = false;
  const res = {
    status(code: number) { status = code; return this; },
    json() { return this; },
  } as unknown as Response;
  authenticateToken(req, res, () => { nextCalled = true; });
  return { status, nextCalled, userId: req.userId };
};

test("cannot issue tokens without an explicit secret", () => {
  delete process.env.JWT_SECRET;
  expect(() => createToken("user", "name")).toThrow("JWT_SECRET");
});

test("cannot issue tokens with an insecure short secret", () => {
  process.env.JWT_SECRET = "weak";
  expect(() => createToken("user", "name")).toThrow("JWT_SECRET");
});

test("accepts an HS256 token with a strong configured secret", () => {
  process.env.JWT_SECRET = secret;
  expect(authenticate(createToken("user", "name"))).toEqual({
    status: 200, nextCalled: true, userId: "user",
  });
});

test("rejects non-HS256 and invalid user ID tokens", () => {
  process.env.JWT_SECRET = secret;
  for (const token of [
    jwt.sign({ userId: "user" }, secret, { algorithm: "HS384" }),
    jwt.sign({ userId: 123 }, secret),
    jwt.sign({ userId: "user" }, "attacker-secret"),
  ]) {
    expect(authenticate(token)).toEqual({
      status: 401, nextCalled: false, userId: undefined,
    });
  }
});
