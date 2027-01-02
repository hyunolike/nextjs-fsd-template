import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { httpClient, withoutRefresh } from "@/shared/api";
import { QUERY_KEYS } from "@/shared/config";
import { tokenStorage } from "@/shared/lib";
import { useSessionStore } from "@/entities/session";
import { userSchema } from "@/entities/user";
import type { LoginFormValues } from "../model/schema";
const responseSchema = z.object({
  accessToken: z.string().min(1),
  user: userSchema,
});
export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    gcTime: 0,
    onMutate: async () => {
      useSessionStore.getState().beginAuth();
      await queryClient.cancelQueries();
      queryClient.removeQueries();
      return { generation: tokenStorage.generation() };
    },
    mutationFn: async (values: LoginFormValues) => {
      try {
        return responseSchema.parse(
          (await httpClient.post("/auth/login", values, withoutRefresh)).data,
        );
      } finally {
        values.password = "";
      }
    },
    onSuccess: (data, _values, context) => {
      if (context?.generation !== tokenStorage.generation()) return;
      useSessionStore.getState().signIn(data.accessToken);
      queryClient.setQueryData([...QUERY_KEYS.session, "me"], data.user);
    },
    onError: (_error, _values, context) => {
      if (context?.generation === tokenStorage.generation())
        useSessionStore.setState({ status: "unauthenticated", failure: null });
    },
  });
}
