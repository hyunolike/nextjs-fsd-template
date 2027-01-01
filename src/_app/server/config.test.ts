// @vitest-environment node
import { describe, expect, it } from "vitest";
import { DEVELOPMENT_SECRET, readDemoConfig } from "./config";
describe("demo execution boundary", () => {
  it("defaults production off without requiring a demo credential", () => {
    expect(readDemoConfig({ NODE_ENV: "production" }).enabled).toBe(false);
    expect(readDemoConfig({ NODE_ENV: "development" }).enabled).toBe(true);
  });
  it("rejects implicit/weak/example production secrets", () => {
    for (const secret of [
      undefined,
      "short",
      DEVELOPMENT_SECRET,
      "dev-only-secret-do-not-use-in-prod",
    ]) {
      expect(() =>
        readDemoConfig({
          NODE_ENV: "production",
          DEMO_MODE: "on",
          MOCK_AUTH_SECRET: secret,
        }),
      ).toThrow("MOCK_AUTH_SECRET");
    }
    expect(
      readDemoConfig({
        NODE_ENV: "production",
        DEMO_MODE: "on",
        MOCK_AUTH_SECRET: "synthetic-test-secret-for-unit-tests-only",
      }).enabled,
    ).toBe(true);
  });
  it("rejects invalid mode and accepts a fixed application origin", () => {
    expect(() =>
      readDemoConfig({ NODE_ENV: "test", DEMO_MODE: "yes" }),
    ).toThrow();
    expect(
      readDemoConfig({ NODE_ENV: "test", APP_ORIGIN: "https://example.test" })
        .origin,
    ).toBe("https://example.test");
  });
});
