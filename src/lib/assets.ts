import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** True when a site path such as "/resume.pdf" exists in public/, so a link is never shipped to a missing file. */
export function hasPublicFile(sitePath: string): boolean {
  return existsSync(fileURLToPath(new URL(`../../public${sitePath}`, import.meta.url)));
}
