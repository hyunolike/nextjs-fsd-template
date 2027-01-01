import { z } from "zod";
export const todoSchema = z.object({
  id: z.string(),
  title: z.string(),
  isDone: z.boolean(),
  createdAt: z.iso.datetime(),
});
export const createTodoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Use 200 characters or fewer"),
});
export const toggleTodoSchema = z.object({ isDone: z.boolean() });
export type Todo = z.infer<typeof todoSchema>;
