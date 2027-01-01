import "server-only";
import { randomUUID } from "node:crypto";
import type { Todo } from "@/entities/todo/index.server";

export const demoUser = {
  id: "user-1",
  email: "demo@example.com",
  name: "Demo User",
};
export const DEMO_PASSWORD = "password123";
// Demo data belongs to the single demo user. This store is deliberately process-local.
const state = globalThis as typeof globalThis & { __fsdDemoTodos?: Todo[] };
const todos = (state.__fsdDemoTodos ??= [
  {
    id: "todo-1",
    title: "Read the FSD architecture docs",
    isDone: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "todo-2",
    title: "Wire up a new feature slice",
    isDone: false,
    createdAt: new Date().toISOString(),
  },
]);
export function listTodos(userId: string): Todo[] {
  return userId === demoUser.id ? structuredClone(todos) : [];
}
export function createTodo(title: string) {
  const todo = {
    id: randomUUID(),
    title,
    isDone: false,
    createdAt: new Date().toISOString(),
  };
  todos.unshift(todo);
  return structuredClone(todo);
}
export function toggleTodo(id: string, isDone: boolean) {
  const todo = todos.find((item) => item.id === id);
  if (!todo) return null;
  todo.isDone = isDone;
  return structuredClone(todo);
}
export function deleteTodo(id: string) {
  const index = todos.findIndex((item) => item.id === id);
  if (index < 0) return false;
  todos.splice(index, 1);
  return true;
}
