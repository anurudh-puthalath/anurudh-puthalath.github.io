import { existsSync } from "node:fs";
import { join } from "node:path";

/** True when a site path such as "/resume.pdf" exists in public/, so a link is never shipped to a missing file.
 *  Resolved from the project root: Astro builds from there, and a bundled chunk's import.meta.url is not the source path. */
export function hasPublicFile(sitePath: string): boolean {
  return existsSync(join(process.cwd(), "public", sitePath));
}
