import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { redirect } from "next/navigation";
import { getDemoSession, listTodos } from "@/_app/server/index.server";
import { TodosPage } from "@/_pages/todos";
import { createQueryClient } from "@/shared/api/index.server";
import { QUERY_KEYS } from "@/shared/config";
export default async function Page() {
  const user = await getDemoSession();
  if (!user) redirect("/login");
  const client = createQueryClient();
  await client.prefetchQuery({
    queryKey: QUERY_KEYS.todos,
    queryFn: () => listTodos(user.id),
  });
  return (
    <HydrationBoundary state={dehydrate(client)}>
      <TodosPage />
    </HydrationBoundary>
  );
}
