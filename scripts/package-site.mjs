// Next's standalone server needs its browser assets next to the traced server files.
import { cp, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const release = path.join(root, ".next", "standalone");
await mkdir(path.join(release, ".next"), { recursive: true });
await cp(
  path.join(root, ".next", "static"),
  path.join(release, ".next", "static"),
  { recursive: true },
);
if (existsSync(path.join(root, "public"))) {
  await cp(path.join(root, "public"), path.join(release, "public"), {
    recursive: true,
  });
}
