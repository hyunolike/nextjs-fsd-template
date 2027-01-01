import { defineConfig } from "steiger";
import fsd from "@feature-sliced/steiger-plugin";
export default defineConfig([
  ...fsd.configs.recommended,
  {
    // Reusable educational actions are intentionally visible in this template.
    files: ["./src/features/**", "./src/entities/**"],
    rules: { "fsd/insignificant-slice": "off" },
  },
]);
