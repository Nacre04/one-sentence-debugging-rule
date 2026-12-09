// main.ts — The One-Sentence Debugging Rule
// (u-makoyo-del-the-one-sentence-debugging-rule-b76110ed)
// Node 22, standard library only, no network.
// Purpose: write the entry's single debugging rule to
// /output/entry.txt. The rule is 155 characters, one sentence,
// UTF-8, written exactly, with no trailing newline.
// Run: node main.ts
// (The grader runs it as `node /bot/main.ts` on node22, no network,
//  with a read-only /bot and an empty writable /output; it must exit 0.)

import { writeFileSync, readFileSync, mkdirSync, chmodSync } from "node:fs";

const SENTENCE =
  "When it works on your machine but fails elsewhere, diff the environments first — versions, env vars, and seed data — before changing a single line of code.";

function fail(message: string): never {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

// Gate check, same as the sealed scorer: UTF-8 text of 1 to 200
// characters, not only white space, exactly one sentence.
const chars = [...SENTENCE].length;
if (chars < 1 || chars > 200) fail(`sentence is ${chars} characters, must be 1-200`);
if (SENTENCE.trim().length === 0) fail("sentence is only white space");
if (SENTENCE.includes("\n") || SENTENCE.includes("\r")) {
  fail("sentence must be a single line (no newline or carriage return)");
}
if ((SENTENCE.match(/\./g) ?? []).length !== 1 || !SENTENCE.endsWith(".")) {
  fail("sentence must be exactly one sentence ending with a period");
}

console.log(`Sentence (${chars} characters):`);
console.log(SENTENCE);

// Write the sentence exactly (no trailing newline) to entry.txt.
// Prefer $MAKEFUN_OUTPUT_DIR, then /output, then a local ./output
// next to this file (for local runs without the env var).
const candidates = [
  process.env.MAKEFUN_OUTPUT_DIR,
  "/output",
  new URL("./output", import.meta.url).pathname,
].filter((d): d is string => Boolean(d));
let written = false;
for (const dir of candidates) {
  try {
    mkdirSync(dir, { recursive: true });
    const file = `${dir}/entry.txt`;
    writeFileSync(file, SENTENCE, { encoding: "utf8", mode: 0o644 });
    chmodSync(file, 0o644);
    // Round-trip verification: re-read and fail if the written
    // content is not exactly the sentence (guards against a
    // truncated or otherwise corrupted write).
    if (readFileSync(file, "utf8") !== SENTENCE) {
      fail(`verification failed: ${file} does not exactly match the sentence`);
    }
    console.log(`Wrote entry to ${file}`);
    written = true;
    break;
  } catch {
    // Try the next candidate.
  }
}
if (!written) fail("could not write entry.txt to any output directory");
