"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { httpClient, withoutRefresh } from "@/shared/api";
import { tokenStorage } from "@/shared/lib";
import { useSessionStore } from "@/entities/session";
export function useLogoutMutation() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    onMutate: async () => {
      useSessionStore.getState().beginAuth();
      await queryClient.cancelQueries();
      queryClient.removeQueries();
      return { generation: tokenStorage.generation() };
    },
    mutationFn: () => httpClient.post("/auth/logout", {}, withoutRefresh),
    onSuccess: (_response, _variables, context) => {
      if (context?.generation !== tokenStorage.generation()) return;
      useSessionStore.getState().signOut();
      router.replace("/login");
      router.refresh();
    },
    onError: (_error, _variables, context) => {
      if (context?.generation === tokenStorage.generation())
        useSessionStore.setState({ status: "error", failure: "logout" });
    },
  });
}
