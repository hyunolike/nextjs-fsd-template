"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { useSessionStore } from "@/entities/session";
import { Button, Input, Label } from "@/shared/ui";

import { useCreateTodoMutation } from "../api/use-create-mutation";
import { createTodoSchema, type CreateTodoValues } from "../model/schema";

export function CreateTodoForm() {
  const createTodoMutation = useCreateTodoMutation();
  const authenticated = useSessionStore(
    (state) => state.status === "authenticated",
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTodoValues>({
    resolver: zodResolver(createTodoSchema),
    defaultValues: { title: "" },
  });

  const onSubmit = handleSubmit((values) => {
    if (!authenticated || createTodoMutation.isPending) return;
    createTodoMutation.mutate(values.title, { onSuccess: () => reset() });
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-1.5">
      <Label htmlFor="new-todo">New todo</Label>
      <div className="flex gap-2">
        <Input
          id="new-todo"
          placeholder="Add a new todo"
          disabled={!authenticated || createTodoMutation.isPending}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "title-error" : undefined}
          {...register("title")}
        />
        <Button
          type="submit"
          disabled={!authenticated || createTodoMutation.isPending}
        >
          Add
        </Button>
      </div>
      {errors.title && (
        <p id="title-error" role="alert" className="text-xs text-red-600">
          {errors.title.message}
        </p>
      )}
      {createTodoMutation.isError && (
        <p role="alert">Could not add your todo. Please try again.</p>
      )}
    </form>
  );
}
