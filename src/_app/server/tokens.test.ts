// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { issueToken, verifyToken } from "./tokens";
beforeEach(() => {
  vi.stubEnv("NODE_ENV", "test");
  vi.stubEnv("DEMO_MODE", "on");
});
afterEach(() => vi.unstubAllEnvs());
it("uses the library to enforce token purpose and rejects invalid input", async () => {
  const access = await issueToken("user-1", "access");
  const refresh = await issueToken("user-1", "refresh");
  expect(await verifyToken(access, "access")).toBe("user-1");
  expect(await verifyToken(refresh, "refresh")).toBe("user-1");
  expect(await verifyToken(access, "refresh")).toBeNull();
  expect(await verifyToken(refresh, "access")).toBeNull();
  expect(await verifyToken("invalid", "access")).toBeNull();
  expect(await verifyToken(undefined, "refresh")).toBeNull();
});

it("expires an access token while its refresh session remains valid", async () => {
  vi.useFakeTimers();
  try {
    const access = await issueToken("user-1", "access");
    const refresh = await issueToken("user-1", "refresh");
    vi.setSystemTime(Date.now() + 46_000);
    expect(await verifyToken(access, "access")).toBeNull();
    expect(await verifyToken(refresh, "refresh")).toBe("user-1");
  } finally {
    vi.useRealTimers();
  }
});
