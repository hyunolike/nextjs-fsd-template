import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";
export const env = createEnv({
  client: {
    NEXT_PUBLIC_API_BASE_URL: z
      .string()
      .refine(
        (value) =>
          value === "/api" ||
          (URL.canParse(value) && new URL(value).protocol === "https:"),
        "Use /api or an explicit HTTPS API URL",
      )
      .default("/api"),
  },
  runtimeEnv: {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  },
});
