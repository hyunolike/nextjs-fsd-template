import axios, {
  AxiosError,
  CanceledError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { z } from "zod";
import { env } from "@/shared/config";
import { tokenStorage } from "@/shared/lib";
import { ApiError } from "./api-error";

type AuthRequestConfig = AxiosRequestConfig & { skipAuthRefresh?: boolean };
interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _generation?: number;
  skipAuthRefresh?: boolean;
}
export const withoutRefresh: AuthRequestConfig = { skipAuthRefresh: true };
export const httpClient = axios.create({
  baseURL: env.NEXT_PUBLIC_API_BASE_URL,
  withCredentials: true,
  timeout: 10_000,
});
const expiredListeners = new Set<() => void>();
export function onAuthExpired(listener: () => void) {
  expiredListeners.add(listener);
  return () => {
    expiredListeners.delete(listener);
  };
}
function expire(expected: number) {
  if (tokenStorage.generation() !== expected) return;
  tokenStorage.clear();
  for (const listener of expiredListeners) listener();
}
const cancelled = () =>
  new CanceledError("Session changed or request was cancelled");
function assertCurrent(config: RetriableConfig) {
  if (
    config._generation !== tokenStorage.generation() ||
    config.signal?.aborted
  )
    throw cancelled();
}
function toApiError(error: unknown) {
  if (error instanceof ApiError) return error;
  const parsed = z
    .object({ message: z.string() })
    .safeParse(axios.isAxiosError(error) ? error.response?.data : null);
  return new ApiError(
    axios.isAxiosError(error) ? (error.response?.status ?? 0) : 0,
    parsed.success
      ? parsed.data
      : { message: "Unable to reach the server. Please try again." },
  );
}
let refreshFlight: {
  generation: number;
  controller: AbortController;
  promise: Promise<string>;
} | null = null;
tokenStorage.subscribe(() => {
  refreshFlight?.controller.abort();
  refreshFlight = null;
});
function refreshAccessToken(expected: number): Promise<string> {
  if (refreshFlight?.generation === expected) return refreshFlight.promise;
  const controller = new AbortController();
  const flight = {
    generation: expected,
    controller,
    promise: Promise.resolve(""),
  };
  flight.promise = (async () => {
    try {
      const response = await axios.post(
        `${env.NEXT_PUBLIC_API_BASE_URL}/auth/refresh`,
        {},
        { withCredentials: true, timeout: 5_000, signal: controller.signal },
      );
      return z.object({ accessToken: z.string().min(1) }).parse(response.data)
        .accessToken;
    } finally {
      if (refreshFlight === flight) refreshFlight = null;
    }
  })();
  refreshFlight = flight;
  return flight.promise;
}
httpClient.interceptors.request.use((config) => {
  const request = config as RetriableConfig;
  request._generation ??= tokenStorage.generation();
  assertCurrent(request);
  const token = tokenStorage.get();
  if (token && !request.skipAuthRefresh)
    request.headers.set("Authorization", `Bearer ${token}`);
  else request.headers.delete("Authorization");
  return request;
});
httpClient.interceptors.response.use(
  (response) => {
    assertCurrent(response.config as RetriableConfig);
    return response;
  },
  async (error: AxiosError) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    const config = error.config as RetriableConfig | undefined;
    if (!config) return Promise.reject(toApiError(error));
    assertCurrent(config);
    if (error.response?.status === 401 && !config.skipAuthRefresh) {
      if (config._retry) {
        expire(config._generation!);
        return Promise.reject(toApiError(error));
      }
      config._retry = true;
      try {
        const token = await refreshAccessToken(config._generation!);
        assertCurrent(config);
        if (!tokenStorage.replace(token, config._generation!))
          throw cancelled();
        return httpClient(config);
      } catch (refreshError) {
        assertCurrent(config);
        if (
          axios.isAxiosError(refreshError) &&
          refreshError.response?.status === 401
        )
          expire(config._generation!);
        return Promise.reject(
          axios.isCancel(refreshError)
            ? refreshError
            : toApiError(refreshError),
        );
      }
    }
    return Promise.reject(toApiError(error));
  },
);
