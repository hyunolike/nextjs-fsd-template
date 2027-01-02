"use client";
import { useEffect } from "react";
import axios from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { ApiError, onAuthExpired } from "@/shared/api";
import { QUERY_KEYS } from "@/shared/config";
import { tokenStorage } from "@/shared/lib";
import { useSessionStore } from "@/entities/session";
import { userApi } from "@/entities/user";

export function SessionBootstrap() {
  const queryClient = useQueryClient();
  const attempt = useSessionStore((state) => state.attempt);
  const pathname = usePathname();
  const router = useRouter();
  useEffect(
    () =>
      onAuthExpired(() => {
        useSessionStore.setState({ status: "unauthenticated", failure: null });
        void queryClient.cancelQueries();
        queryClient.clear();
        if (pathname === "/todos" || pathname.startsWith("/todos/"))
          router.replace("/login");
      }),
    [pathname, queryClient, router],
  );
  useEffect(() => {
    const controller = new AbortController();
    const expected = tokenStorage.generation();
    if (useSessionStore.getState().status !== "checking") return;
    userApi
      .fetchCurrentUser(controller.signal)
      .then((user) => {
        if (controller.signal.aborted || tokenStorage.generation() !== expected)
          return;
        queryClient.setQueryData([...QUERY_KEYS.session, "me"], user);
        useSessionStore.setState({ status: "authenticated", failure: null });
      })
      .catch((error) => {
        if (
          controller.signal.aborted ||
          tokenStorage.generation() !== expected ||
          axios.isCancel(error)
        )
          return;
        useSessionStore.setState({
          status:
            error instanceof ApiError &&
            (error.status === 401 || error.status === 404)
              ? "unauthenticated"
              : "error",
          failure:
            error instanceof ApiError &&
            (error.status === 401 || error.status === 404)
              ? null
              : "bootstrap",
        });
      });
    return () => controller.abort();
  }, [attempt, queryClient]);
  return null;
}
