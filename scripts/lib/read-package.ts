import { readFileSync } from "node:fs"
import { join } from "node:path"

export function readPackage(root: string) {
  return JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
}
