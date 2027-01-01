import { cleanup, render, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createQueryClient, ApiError } from "@/shared/api";
import { tokenStorage } from "@/shared/lib";
import { useSessionStore } from "@/entities/session";
import { userApi } from "@/entities/user";
import { SessionBootstrap } from "./session-bootstrap";
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ replace: vi.fn() }),
}));
const user = { id: "user-1", email: "demo@example.com", name: "Demo User" };
beforeEach(() => {
  tokenStorage.clear();
  useSessionStore.setState({ status: "checking", attempt: 0, failure: null });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
function mount() {
  const client = createQueryClient();
  render(
    <QueryClientProvider client={client}>
      <SessionBootstrap />
    </QueryClientProvider>,
  );
  return client;
}
it("verifies a session even with no in-memory access token", async () => {
  vi.spyOn(userApi, "fetchCurrentUser").mockResolvedValue(user);
  const client = mount();
  await waitFor(() =>
    expect(useSessionStore.getState().status).toBe("authenticated"),
  );
  expect(client.getQueryData(["session", "me"])).toEqual(user);
});
it("offers retry on transient failures instead of treating them as anonymous", async () => {
  vi.spyOn(userApi, "fetchCurrentUser")
    .mockRejectedValueOnce(new ApiError(0, { message: "offline" }))
    .mockResolvedValue(user);
  mount();
  await waitFor(() => expect(useSessionStore.getState().status).toBe("error"));
  useSessionStore.getState().retry();
  await waitFor(() =>
    expect(useSessionStore.getState().status).toBe("authenticated"),
  );
});
it("ignores a previous session's late bootstrap response", async () => {
  let resolve!: (value: typeof user) => void;
  vi.spyOn(userApi, "fetchCurrentUser").mockReturnValue(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const client = mount();
  useSessionStore.getState().signOut();
  resolve(user);
  await waitFor(() =>
    expect(useSessionStore.getState().status).toBe("unauthenticated"),
  );
  expect(client.getQueryData(["session", "me"])).toBeUndefined();
});
