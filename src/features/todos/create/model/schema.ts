import { z } from "zod";
import { createTodoSchema } from "@/entities/todo";
export { createTodoSchema };
export type CreateTodoValues = z.infer<typeof createTodoSchema>;
