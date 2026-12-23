import { createHash } from "node:crypto";

// Words kept off the site, stored as short SHA-256 prefixes so this public repo does not list them.
// Recompute with: printf '%s' word | sha256sum | cut -c1-16
const NEVER = new Set(["1272dcc42dbfeb2a", "d209bcc17778fd19"]);
const NOT_PROMINENT = new Set(["6c126e81fa8dc29d", "8ec9bf3fc65f4184", "e88b582743998b75"]);

const hash = (w: string) => createHash("sha256").update(w.toLowerCase()).digest("hex").slice(0, 16);
const words = (text: string) => text.split(/[^A-Za-z]+/).filter(Boolean);

/** Words anywhere in the text that must never appear on the site. */
export const neverWords = (text: string) => words(text).filter((w) => NEVER.has(hash(w)));
/** Words that may sit in the skills list but not in a heading, title or summary. */
export const notProminentWords = (text: string) => words(text).filter((w) => NOT_PROMINENT.has(hash(w)));

/** A run of digits, spaces and hyphens holding ten or more digits: the shape of a phone number, not a year beside a count. */
export const phoneNumbers = (text: string) =>
  (text.match(/\+?\d[\d\s-]{8,}\d/g) ?? []).filter((run) => run.replace(/\D/g, "").length >= 10);
