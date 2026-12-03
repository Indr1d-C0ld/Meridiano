// Nitro bundles PGlite's JS but not its WASM/data files: copy them next to the
// server chunks so the embedded database also works in the built server.
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const serverDir = join(process.cwd(), ".output/server");
if (!existsSync(serverDir)) {
  console.log("[pglite] .output/server not found, skip");
  process.exit(0);
}
const dist = join(process.cwd(), "node_modules/@electric-sql/pglite/dist");
const targets = [serverDir];
for (const sub of ["_libs", "_chunks", "chunks"]) {
  const p = join(serverDir, sub);
  if (existsSync(p) && statSync(p).isDirectory()) targets.push(p);
}
for (const name of readdirSync(dist).filter((n) => /\.(wasm|data)$/.test(n))) {
  for (const dir of targets) copyFileSync(join(dist, name), join(dir, name));
  console.log("[pglite] copied", name);
}
