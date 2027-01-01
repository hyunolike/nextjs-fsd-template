"use client";
import Link from "next/link";
import { Button, Spinner } from "@/shared/ui";
import { useSessionStore } from "@/entities/session";
import { useCurrentUserQuery, UserAvatar } from "@/entities/user";
import { useLogoutMutation } from "@/features/auth/logout";
export function Header() {
  const status = useSessionStore((state) => state.status);
  const failure = useSessionStore((state) => state.failure);
  const retry = useSessionStore((state) => state.retry);
  const logout = useLogoutMutation();
  const user = useCurrentUserQuery(status === "authenticated");
  return (
    <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-6 py-3">
      <Link
        href="/"
        className="text-sm font-semibold tracking-tight text-neutral-900"
      >
        FSD Template
      </Link>
      <div className="flex items-center gap-3">
        {status === "checking" && (
          <span role="status" className="flex gap-2">
            <Spinner />
            Checking session…
          </span>
        )}
        {status === "unauthenticated" && (
          <Button asChild size="sm" variant="outline">
            <Link href="/login">Sign in</Link>
          </Button>
        )}
        {status === "authenticated" && (
          <>
            {user.data && <UserAvatar user={user.data} />}
            <Button size="sm" variant="ghost" onClick={() => logout.mutate()}>
              Sign out
            </Button>
          </>
        )}
        {status === "error" && (
          <div role="alert" className="flex items-center gap-2 text-sm">
            <span>
              {failure === "logout"
                ? "Sign out failed."
                : "Session check failed."}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => (failure === "logout" ? logout.mutate() : retry())}
            >
              {failure === "logout" ? "Retry sign out" : "Retry session"}
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
