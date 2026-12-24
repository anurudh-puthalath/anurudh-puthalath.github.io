import { describe, expect, test } from "vitest";
import { tokenize, tokenCount, TOKENIZER } from "../src/lib/tokenizer";

describe("tokenizer", () => {
  test("splits the name the way o200k_base does, with its real token IDs", () => {
    const t = tokenize("Anurudh Puthalath");
    expect(t.map((p) => p.text)).toEqual(["An", "ur", "udh", " P", "uth", "al", "ath"]);
    expect(t.map((p) => p.id)).toEqual([2223, 330, 115904, 398, 1239, 280, 725]);
  });

  test("the pieces join back into the original text", () => {
    const s = "Software engineer at Runo, where my platform replaced a paid vendor";
    expect(tokenize(s).map((p) => p.text).join("")).toBe(s);
  });

  test("counts tokens", () => {
    expect(tokenCount("Work since 2021")).toBe(5);
    expect(tokenCount("Contact")).toBe(1);
  });

  test("names the tokenizer", () => {
    expect(TOKENIZER).toBe("o200k_base");
  });
});
