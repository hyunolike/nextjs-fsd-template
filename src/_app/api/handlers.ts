import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  createTodoSchema,
  toggleTodoSchema,
} from "@/entities/todo/index.server";
import { readDemoConfig } from "../server/config";
import {
  createTodo,
  deleteTodo,
  demoUser,
  DEMO_PASSWORD,
  listTodos,
  toggleTodo,
} from "../server/demo-data";
import { issueToken, REFRESH_COOKIE, verifyToken } from "../server/tokens";

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(256),
});
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
function guard(request: Request, write = false) {
  const config = readDemoConfig();
  if (!config.enabled) return json({ message: "Demo API is disabled" }, 404);
  if (
    write &&
    request.headers.get("origin") !==
      (config.origin ?? new URL(request.url).origin)
  ) {
    return json({ message: "Invalid request origin" }, 403);
  }
  return null;
}
async function body(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
async function currentUser(request: Request) {
  const auth = request.headers.get("authorization");
  const id = await verifyToken(
    auth?.startsWith("Bearer ") ? auth.slice(7) : undefined,
    "access",
  );
  return id === demoUser.id ? demoUser : null;
}
export async function login(request: Request) {
  const denied = guard(request, true);
  if (denied) return denied;
  const parsed = credentialsSchema.safeParse(await body(request));
  if (!parsed.success)
    return json({ message: "Enter a valid email and password" }, 400);
  if (
    parsed.data.email !== demoUser.email ||
    parsed.data.password !== DEMO_PASSWORD
  )
    return json({ message: "Invalid email or password" }, 401);
  const response = json({
    accessToken: await issueToken(demoUser.id, "access"),
    user: demoUser,
  });
  response.cookies.set(
    REFRESH_COOKIE,
    await issueToken(demoUser.id, "refresh"),
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: readDemoConfig().production,
      maxAge: 60 * 60 * 24 * 7,
    },
  );
  return response;
}
export async function refresh(request: NextRequest) {
  const denied = guard(request, true);
  if (denied) return denied;
  const id = await verifyToken(
    request.cookies.get(REFRESH_COOKIE)?.value,
    "refresh",
  );
  if (id !== demoUser.id) return json({ message: "Session expired" }, 401);
  // No Set-Cookie: a delayed refresh cannot restore a cookie cleared by logout.
  return json({ accessToken: await issueToken(id, "access") });
}
export async function logout(request: Request) {
  const denied = guard(request, true);
  if (denied) return denied;
  const response = json({ ok: true });
  response.cookies.set(REFRESH_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: readDemoConfig().production,
    maxAge: 0,
  });
  return response;
}
export async function me(request: Request) {
  const denied = guard(request);
  if (denied) return denied;
  const user = await currentUser(request);
  return user ? json(user) : json({ message: "Unauthorized" }, 401);
}
export async function getTodos(request: Request) {
  const denied = guard(request);
  if (denied) return denied;
  const user = await currentUser(request);
  return user
    ? json(listTodos(user.id))
    : json({ message: "Unauthorized" }, 401);
}
export async function postTodo(request: Request) {
  const denied = guard(request, true);
  if (denied) return denied;
  if (!(await currentUser(request)))
    return json({ message: "Unauthorized" }, 401);
  const parsed = createTodoSchema.safeParse(await body(request));
  return parsed.success
    ? json(createTodo(parsed.data.title), 201)
    : json({ message: "Enter a title of 1–200 characters" }, 400);
}
type RouteParams = { params: Promise<{ id: string }> };
export async function patchTodo(request: Request, { params }: RouteParams) {
  const denied = guard(request, true);
  if (denied) return denied;
  if (!(await currentUser(request)))
    return json({ message: "Unauthorized" }, 401);
  const parsed = toggleTodoSchema.safeParse(await body(request));
  if (!parsed.success)
    return json({ message: "isDone must be a boolean" }, 400);
  const todo = toggleTodo((await params).id, parsed.data.isDone);
  return todo ? json(todo) : json({ message: "Todo not found" }, 404);
}
export async function removeTodo(request: Request, { params }: RouteParams) {
  const denied = guard(request, true);
  if (denied) return denied;
  if (!(await currentUser(request)))
    return json({ message: "Unauthorized" }, 401);
  return deleteTodo((await params).id)
    ? new NextResponse(null, {
        status: 204,
        headers: { "Cache-Control": "no-store" },
      })
    : json({ message: "Todo not found" }, 404);
}
