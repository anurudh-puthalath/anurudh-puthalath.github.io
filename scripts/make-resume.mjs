// Prints resume/resume.html to public/resume.pdf with the local Chrome.
// Run: node scripts/make-resume.mjs   (needs google-chrome on PATH)
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
execFileSync("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
  `--print-to-pdf=${join(root, "public/resume.pdf")}`, `file://${join(root, "resume/resume.html")}`], { stdio: "ignore" });
console.log("wrote public/resume.pdf");
