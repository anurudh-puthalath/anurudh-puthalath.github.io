// Real token IDs, worked out at build time with OpenAI's public o200k_base tokenizer. Nothing of it ships to the browser.
import { Tiktoken } from "js-tiktoken/lite";
import o200k from "js-tiktoken/ranks/o200k_base";

export const TOKENIZER = "o200k_base";
const enc = new Tiktoken(o200k);

export interface Token { text: string; id: number }

/** The text split into its tokens, each with its ID. The pieces join back into the text. */
export function tokenize(text: string): Token[] {
  return enc.encode(text).map((id) => ({ id, text: enc.decode([id]) }));
}

export const tokenCount = (text: string) => enc.encode(text).length;
