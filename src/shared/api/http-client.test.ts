import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tokenStorage } from "@/shared/lib";
import { ApiError } from "./api-error";
import { httpClient, onAuthExpired, withoutRefresh } from "./http-client";
const adapter = httpClient.defaults.adapter;
function response(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
): AxiosResponse {
  return {
    config,
    status,
    data,
    statusText: String(status),
    headers: new AxiosHeaders(),
  };
}
function rejected(config: InternalAxiosRequestConfig, status = 401) {
  return new AxiosError(
    "synthetic",
    "ERR_BAD_REQUEST",
    config,
    undefined,
    response(config, status, { message: "synthetic" }),
  );
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
beforeEach(() => {
  tokenStorage.clear();
});
afterEach(() => {
  httpClient.defaults.adapter = adapter;
  vi.restoreAllMocks();
  tokenStorage.clear();
});
describe("auth transport lifecycle", () => {
  it("deduplicates concurrent 401 refreshes and retries with the new token", async () => {
    tokenStorage.set("old");
    const gate = deferred<AxiosResponse>();
    const refresh = vi.spyOn(axios, "post").mockReturnValue(gate.promise);
    httpClient.defaults.adapter = async (config) => {
      if (config.headers.get("Authorization") !== "Bearer new")
        throw rejected(config);
      return response(config, 200, { ok: true });
    };
    const first = httpClient.get("/one");
    const second = httpClient.get("/two");
    await vi.waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    gate.resolve({ data: { accessToken: "new" } } as AxiosResponse);
    expect((await Promise.all([first, second])).map((r) => r.status)).toEqual([
      200, 200,
    ]);
    expect(tokenStorage.get()).toBe("new");
  });
  it("rejects a refresh response arriving after logout or a different login", async () => {
    tokenStorage.set("old");
    const gate = deferred<AxiosResponse>();
    const refresh = vi.spyOn(axios, "post").mockReturnValue(gate.promise);
    httpClient.defaults.adapter = async (config) => {
      throw rejected(config);
    };
    const pending = httpClient.get("/todos").catch((error) => error);
    await vi.waitFor(() => expect(refresh).toHaveBeenCalledOnce());
    tokenStorage.clear();
    tokenStorage.set("new-account");
    gate.resolve({ data: { accessToken: "old-session" } } as AxiosResponse);
    expect(axios.isCancel(await pending)).toBe(true);
    expect(tokenStorage.get()).toBe("new-account");
  });
  it("rejects successful stale data responses before they reach a cache", async () => {
    const gate = deferred<AxiosResponse>();
    httpClient.defaults.adapter = (config) =>
      gate.promise.then((value) => ({ ...value, config }));
    const pending = httpClient.get("/todos").catch((error) => error);
    await Promise.resolve();
    tokenStorage.clear();
    gate.resolve({
      data: [],
      status: 200,
      headers: new AxiosHeaders(),
      statusText: "OK",
    } as AxiosResponse);
    expect(axios.isCancel(await pending)).toBe(true);
  });
  it("expires the session only on a confirmed refresh401", async () => {
    tokenStorage.set("old");
    const expired = vi.fn();
    const unsubscribe = onAuthExpired(expired);
    httpClient.defaults.adapter = async (config) => {
      throw rejected(config);
    };
    const config = {
      headers: new AxiosHeaders(),
    } as InternalAxiosRequestConfig;
    vi.spyOn(axios, "post").mockRejectedValue(rejected(config));
    try {
      await expect(httpClient.get("/todos")).rejects.toBeInstanceOf(ApiError);
      expect(expired).toHaveBeenCalledOnce();
      expect(tokenStorage.get()).toBeNull();
    } finally {
      unsubscribe();
    }
  });
  it("keeps credentials on a transient refresh failure", async () => {
    tokenStorage.set("old");
    const expired = vi.fn();
    const unsubscribe = onAuthExpired(expired);
    httpClient.defaults.adapter = async (config) => {
      throw rejected(config);
    };
    vi.spyOn(axios, "post").mockRejectedValue(
      new AxiosError("offline", "ERR_NETWORK"),
    );
    try {
      await expect(httpClient.get("/todos")).rejects.toMatchObject({
        status: 0,
      });
      expect(expired).not.toHaveBeenCalled();
      expect(tokenStorage.get()).toBe("old");
    } finally {
      unsubscribe();
    }
  });
  it("does not refresh an incorrect login and bounds network waits", async () => {
    const refresh = vi.spyOn(axios, "post");
    httpClient.defaults.adapter = async (config) => {
      throw rejected(config);
    };
    await expect(
      httpClient.post("/auth/login", {}, withoutRefresh),
    ).rejects.toMatchObject({ status: 401 });
    expect(refresh).not.toHaveBeenCalled();
    expect(httpClient.defaults.timeout).toBe(10_000);
  });
  it("honors a caller cancellation while a shared refresh is pending", async () => {
    const gate = deferred<AxiosResponse>();
    const refresh = vi.spyOn(axios, "post").mockReturnValue(gate.promise);
    const controller = new AbortController();
    httpClient.defaults.adapter = async (config) => {
      if (config.headers.get("Authorization") === "Bearer new")
        return response(config, 200, {});
      throw rejected(config);
    };
    const cancelled = httpClient
      .get("/one", { signal: controller.signal })
      .catch((error) => error);
    const other = httpClient.get("/two");
    await vi.waitFor(() => expect(refresh).toHaveBeenCalledOnce());
    controller.abort();
    gate.resolve({ data: { accessToken: "new" } } as AxiosResponse);
    expect(axios.isCancel(await cancelled)).toBe(true);
    expect((await other).status).toBe(200);
  });
});
