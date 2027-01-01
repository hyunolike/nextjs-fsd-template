import { spawnSync } from "node:child_process";
import { writeFileSync, unlinkSync, existsSync } from "node:fs";
const probes = [
  [
    "src/entities/todo/model/__boundary_probe__.ts",
    "@/_app/bootstrap",
    "forbidden-imports",
  ],
  [
    "src/entities/todo/model/__boundary_probe__.ts",
    "@/_pages/login",
    "forbidden-imports",
  ],
  [
    "src/entities/todo/model/__boundary_probe__.ts",
    "@/shared/api/http-client",
    "no-public-api-sidestep",
  ],
  [
    "src/_pages/todos/ui/__boundary_probe__.ts",
    "@/_app/server/index.server",
    "forbidden-imports",
  ],
];
for (const [file, target, rule] of probes) {
  if (existsSync(file)) throw new Error(`Refusing to overwrite ${file}`);
  try {
    writeFileSync(
      file,
      `import * as probe from "${target}";\nexport { probe };\n`,
    );
    const result = spawnSync(
      "pnpm",
      ["exec", "steiger", "./src", "--no-watch", "--reporter", "json"],
      { encoding: "utf8" },
    );
    if (result.error) throw result.error;
    const diagnostics = JSON.parse(result.stdout);
    if (
      result.status !== 1 ||
      !diagnostics.some(
        (item) =>
          item.location?.path.endsWith(file) &&
          item.ruleName.endsWith(rule) &&
          item.severity === "error",
      )
    ) {
      throw new Error(
        `Boundary was not enforced for ${file} → ${target}: ${result.stdout} ${result.stderr}`,
      );
    }
  } finally {
    unlinkSync(file);
  }
}
console.log("Architecture: all 4 prohibited imports were rejected");
