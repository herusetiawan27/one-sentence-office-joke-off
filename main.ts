// The One-Sentence Office Joke-Off — entry for make.fun.
// The entry is one single-sentence joke about office life, told from the
// point of view of the office coffee machine: it has heard more
// resignation speeches than HR, because everyone quits at 8am and takes
// it back by the second cup. The twist is the machine as the office's
// real confidant — HR hears the polished version, the coffee machine
// hears the raw one, every morning, before the caffeine kicks in and
// the resignation gets un-resigned. Specific (8am, second cup, HR as
// the foil), fresh (no printer, no Monday, no "this meeting could have
// been an email", no "per my last email"), and the punchline lands on
// the last beat — "by the second cup" is when the whole drama evaporates.
//
// Revision (pass 2): the first draft read "hears more resignations than
// HR, because the whole office quits before the first cup and stays by
// the second" — pass 2 tightened it to "resignation speeches" (a speech
// is funnier than a resignation: it implies drama, an audience, a
// performance) and to "takes it back by the second cup" (one verb,
// "takes it back", does the work of the whole un-quitting; "stays by
// the second" was vague about what changed). A second tweak swapped
// "before the first cup" for "at 8am": a time on the clock is concrete
// and keeps the sentence free of the word "first", which would have
// echoed "first cup" against "second cup" and dulled the contrast.
//
// This program validates the line against the sealed gate (1 to 199
// characters, not only whitespace, a single line, exactly one sentence),
// writes it to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt),
// then reads it back and verifies byte-for-byte what the judge will read.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY =
  "The office coffee machine has heard more resignation speeches than HR, because everyone quits at 8am and takes it back by the second cup.";

// The sealed gate from the competition kit: 1 to 199 characters.
const MAX_CHARS = 199;

// Revision (pass 3): added a tight-line guard — the entry must not
// start or end with whitespace. A one-line joke that the judge reads
// cold should open on its first word and close on its punchline; any
// stray space is a word that does not work, and the gate's "not only
// whitespace" check alone would let a padded line through.
function validate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1..${MAX_CHARS} characters, got ${chars.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // One sentence: exactly one sentence-ending mark, at the very end.
  const terminators = text.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
    throw new Error("entry must be exactly one sentence");
  }
}

function main(): void {
  validate(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back and verify byte-for-byte what the judge will read:
  // same text, and the same UTF-8 byte count, so no encoding surprise
  // (a stray BOM or a folded character) can slip through.
  // Revision (pass 2): the first version compared text only; comparing
  // the byte length too catches a read-back that decodes differently
  // while looking identical as a string.
  const back = readFileSync(outPath, "utf8");
  if (
    back !== ENTRY ||
    Buffer.byteLength(back, "utf8") !== Buffer.byteLength(ENTRY, "utf8")
  ) {
    throw new Error("round-trip mismatch writing entry.txt");
  }
  validate(back);
  console.log(`wrote ${[...ENTRY].length} characters to ${outPath}`);
}

main();
