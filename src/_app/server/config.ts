export const DEVELOPMENT_SECRET = "template-development-only-secret-0000000000";

export function readDemoConfig(source: NodeJS.ProcessEnv = process.env) {
  const production = source.NODE_ENV === "production";
  const mode = source.DEMO_MODE ?? (production ? "off" : "on");
  if (mode !== "on" && mode !== "off")
    throw new Error("DEMO_MODE must be on or off");
  const enabled = mode === "on";
  const secret = source.MOCK_AUTH_SECRET ?? DEVELOPMENT_SECRET;
  if (
    enabled &&
    production &&
    (secret.length < 32 ||
      secret === DEVELOPMENT_SECRET ||
      secret === "dev-only-secret-do-not-use-in-prod")
  ) {
    throw new Error(
      "Production demo requires an explicit non-example MOCK_AUTH_SECRET of at least 32 characters",
    );
  }
  const origin = source.APP_ORIGIN
    ? new URL(source.APP_ORIGIN).origin
    : undefined;
  return { enabled, secret, production, origin };
}
