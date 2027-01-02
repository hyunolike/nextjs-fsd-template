import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { readDemoConfig } from "./config";

export const REFRESH_COOKIE = "refresh-token";
type Purpose = "access" | "refresh";
const issuer = "nextjs-fsd-demo";

export async function issueToken(userId: string, purpose: Purpose) {
  const key = new TextEncoder().encode(readDemoConfig().secret);
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(issuer)
    .setAudience(purpose)
    .setIssuedAt()
    .setExpirationTime(purpose === "access" ? "45s" : "7d")
    .sign(key);
}

export async function verifyToken(
  token: string | undefined,
  purpose: Purpose,
): Promise<string | null> {
  if (!token || !readDemoConfig().enabled) return null;
  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(readDemoConfig().secret),
      {
        algorithms: ["HS256"],
        issuer,
        audience: purpose,
      },
    );
    return typeof payload.sub === "string" && payload.sub ? payload.sub : null;
  } catch {
    return null;
  }
}
