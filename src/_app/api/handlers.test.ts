// @vitest-environment node
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  login,
  logout,
  refresh,
  me,
  getTodos,
  postTodo,
  patchTodo,
} from "./handlers";
import { issueToken, REFRESH_COOKIE } from "../server/tokens";
const origin = "http://localhost:3179";
function request(
  path: string,
  method = "GET",
  body?: unknown,
  headers: Record<string, string> = {},
) {
  return new NextRequest(origin + path, {
    method,
    headers: {
      ...(method === "GET"
        ? {}
        : { origin, "content-type": "application/json" }),
      ...headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}
beforeEach(() => {
  vi.stubEnv("NODE_ENV", "test");
  vi.stubEnv("DEMO_MODE", "on");
});
afterEach(() => vi.unstubAllEnvs());
describe("demo API boundary", () => {
  it("disables every API in default production mode", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DEMO_MODE", "off");
    expect((await login(request("/api/auth/login", "POST", {}))).status).toBe(
      404,
    );
    expect((await getTodos(request("/api/todos"))).status).toBe(404);
    expect(
      (await refresh(request("/api/auth/refresh", "POST", {}))).status,
    ).toBe(404);
  });
  it("rejects absent/foreign write origins, including ambient-cookie endpoints", async () => {
    for (const handler of [login, refresh, logout, postTodo]) {
      expect(
        (
          await handler(
            request(
              "/api/test",
              "POST",
              {},
              { origin: "https://foreign.test" },
            ),
          )
        ).status,
      ).toBe(403);
      const absent = request("/api/test", "POST", {});
      absent.headers.delete("origin");
      expect((await handler(absent)).status).toBe(403);
    }
  });
  it("validates credentials and returns a minimal user plus HttpOnly cookie", async () => {
    expect(
      (
        await login(
          request("/api/auth/login", "POST", { email: "bad", password: [] }),
        )
      ).status,
    ).toBe(400);
    expect(
      (
        await login(
          request("/api/auth/login", "POST", {
            email: "demo@example.com",
            password: "wrong",
          }),
        )
      ).status,
    ).toBe(401);
    const response = await login(
      request("/api/auth/login", "POST", {
        email: "demo@example.com",
        password: "password123",
      }),
    );
    const data = await response.json();
    expect(data.user).toEqual({
      id: "user-1",
      email: "demo@example.com",
      name: "Demo User",
    });
    expect(data.accessToken).toEqual(expect.any(String));
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
  it("restores using the refresh cookie without rewriting it", async () => {
    const token = await issueToken("user-1", "refresh");
    const response = await refresh(
      request(
        "/api/auth/refresh",
        "POST",
        {},
        { cookie: `${REFRESH_COOKIE}=${token}` },
      ),
    );
    expect(response.status).toBe(200);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(
      (
        await refresh(
          request(
            "/api/auth/refresh",
            "POST",
            {},
            { cookie: `${REFRESH_COOKIE}=invalid` },
          ),
        )
      ).status,
    ).toBe(401);
  });
  it("enforces data-level authentication and schema input", async () => {
    expect((await getTodos(request("/api/todos"))).status).toBe(401);
    const bearer = {
      authorization: `Bearer ${await issueToken("user-1", "access")}`,
    };
    expect(
      (await me(request("/api/auth/me", "GET", undefined, bearer))).status,
    ).toBe(200);
    expect(
      (await postTodo(request("/api/todos", "POST", { title: 12 }, bearer)))
        .status,
    ).toBe(400);
    expect(
      (
        await postTodo(
          request("/api/todos", "POST", { title: "x".repeat(201) }, bearer),
        )
      ).status,
    ).toBe(400);
    expect(
      (
        await patchTodo(
          request("/api/todos/todo-1", "PATCH", { isDone: "false" }, bearer),
          { params: Promise.resolve({ id: "todo-1" }) },
        )
      ).status,
    ).toBe(400);
  });
  it("clears the cookie on an explicit logout", async () => {
    const response = await logout(request("/api/auth/logout", "POST", {}));
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });
});
