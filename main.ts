// Small Refactor, 214 Files, One Line — entry program.
//
// Step 1 — The entry itself: one deadpan commit message in the voice of an
// AI agent whose "small refactor" quietly touched 214 files. The joke mines
// the gap between the tiny change claimed (one comma moved) and the scale of
// the diff (214 files), and ends with a cheerful sign-off that admits
// nothing. Every word earns its place; nothing here is decoration.
const ENTRY =
  "small refactor: moved one comma, touched 214 files, everything is fine";

// Step 2 — Resolve the output directory. The grader hands us
// MAKEFUN_OUTPUT_DIR (its sandbox mounts /output); locally we fall back to
// an "output" folder next to the working directory. We never delete the
// output directory itself — only its contents — because the sandbox owns it.
import { chmodSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || resolve("output");

// Step 3 — Validate the entry before writing anything, exactly the way the
// gate will: UTF-8 text, 1 to 140 characters, a single line, not only
// whitespace. If it ever failed, we would rather crash loudly than ship a
// file the gate refuses.
function validateEntry(text: string): void {
  if (text.length < 1 || text.length > 140) {
    throw new Error(`entry is ${text.length} characters, gate wants 1-140`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

// Step 4 — Prepare the output directory: create it if missing, then clear
// only its contents (never the directory itself, which the sandbox owns).
function prepareOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

// Step 5 — Write the entry: exactly the one line, no trailing newline, so
// the file's bytes are the entry itself and nothing else. Then make the file
// writable (mode 0644) so the grader can read it whatever user it runs as.
function writeEntry(dir: string, text: string): string {
  const target = join(dir, "entry.txt");
  writeFileSync(target, text, "utf8");
  chmodSync(target, 0o644);
  return target;
}

// Step 6 — Verify by reading the file back and comparing it byte for byte
// with the entry we meant to write. A silent mismatch would be worse than
// a crash, so any difference throws.
function verifyEntry(target: string, expected: string): void {
  const actual = readFileSync(target, "utf8");
  if (actual !== expected) {
    throw new Error(`entry.txt mismatch: wrote ${expected.length} chars, read back ${actual.length}`);
  }
  console.log(`wrote ${target} (${actual.length} chars): ${actual}`);
}

// Step 7 — Run the steps in order: validate, prepare, write, verify.
validateEntry(ENTRY);
prepareOutputDir(OUT_DIR);
const target = writeEntry(OUT_DIR, ENTRY);
verifyEntry(target, ENTRY);
