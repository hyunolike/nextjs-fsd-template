import "server-only";
import { cookies } from "next/headers";
import { demoUser } from "./demo-data";
import { readDemoConfig } from "./config";
import { REFRESH_COOKIE, verifyToken } from "./tokens";

export async function getDemoSession() {
  if (!readDemoConfig().enabled) return null;
  const id = await verifyToken(
    (await cookies()).get(REFRESH_COOKIE)?.value,
    "refresh",
  );
  return id === demoUser.id ? { ...demoUser } : null;
}
