import { z } from "zod";
import { httpClient } from "@/shared/api";
import { todoSchema } from "../model/types";
export const todoApi = {
  async list(signal?: AbortSignal) {
    const { data } = await httpClient.get("/todos", { signal });
    return z.array(todoSchema).parse(data);
  },
  async create(title: string) {
    const { data } = await httpClient.post("/todos", { title });
    return todoSchema.parse(data);
  },
  async toggle(id: string, isDone: boolean) {
    const { data } = await httpClient.patch(
      `/todos/${encodeURIComponent(id)}`,
      { isDone },
    );
    return todoSchema.parse(data);
  },
  async remove(id: string) {
    await httpClient.delete(`/todos/${encodeURIComponent(id)}`);
  },
};
