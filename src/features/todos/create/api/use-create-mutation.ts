import { useMutation, useQueryClient } from "@tanstack/react-query";

import { tokenStorage } from "@/shared/lib";
import { QUERY_KEYS } from "@/shared/config";
import { todoApi } from "@/entities/todo";

export function useCreateTodoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    onMutate: () => ({ generation: tokenStorage.generation() }),
    mutationFn: todoApi.create,
    onSuccess: (_data, _variables, context) => {
      if (context?.generation !== tokenStorage.generation()) return;
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.todos });
    },
  });
}
