import { useMutation, useQueryClient } from "@tanstack/react-query";

import { tokenStorage } from "@/shared/lib";
import { QUERY_KEYS } from "@/shared/config";
import { todoApi, type Todo } from "@/entities/todo";

export function useDeleteTodoMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    onMutate: () => ({ generation: tokenStorage.generation() }),
    mutationFn: (todo: Todo) => todoApi.remove(todo.id),
    onSuccess: (_data, _variables, context) => {
      if (context?.generation !== tokenStorage.generation()) return;
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.todos });
    },
  });
}
