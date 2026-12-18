// Bulk IBAN checksum validator: one byte pass, streaming mod-97.
//
// Reads candidate IBANs, one per line, from /input/<id>.in
// (MAKEFUN_INPUT_DIR overrides) and writes "<CC> VALID" / "<CC> INVALID"
// (or "XX INVALID") per line to /output/<id>.out. Spaces are stripped and
// letters upper-cased; a line is valid iff it is 15..34 chars, matches
// /^[A-Z]{2}\d{2}[A-Z0-9]+$/, and the rearranged number is 1 mod 97.
//
// The rearrangement (first 4 chars moved to the end) is handled by holding
// the first four stripped values and folding them in after the rest, so the
// whole file is scanned exactly once with no per-line allocation beyond the
// answer string, which comes from a prebuilt table.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// Byte classes: value 0..35 for [0-9A-Za-z] (digits 0-9, letters 10-35),
// -1 for anything else. IS_LETTER marks A-Z/a-z.
const VALUE = new Int8Array(256).fill(-1);
const IS_LETTER = new Uint8Array(256);
for (let c = 48; c <= 57; c++) VALUE[c] = c - 48;
for (let c = 65; c <= 90; c++) { VALUE[c] = c - 55; IS_LETTER[c] = 1; }
for (let c = 97; c <= 122; c++) { VALUE[c] = c - 87; IS_LETTER[c] = 1; }

// Prebuilt answer lines: ANSWERS[ccIndex * 2 + valid], ccIndex 0..675 for
// AA..ZZ and 676 for XX.
const ANSWERS = [];
for (let a = 0; a < 26; a++) {
  for (let b = 0; b < 26; b++) {
    const cc = String.fromCharCode(65 + a, 65 + b);
    ANSWERS.push(cc + " INVALID\n", cc + " VALID\n");
  }
}
ANSWERS.push("XX INVALID\n", "XX INVALID\n");

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir).filter((f) => f.endsWith(".in")).sort()[0];
const buf = readFileSync(join(inDir, name));

const out = [];
const XX = 676;       // answer-table index when fewer than 2 leading letters
let pos = 0;          // stripped length of the current line
let cc = 676;         // answer-table index for the country code
let head0 = 0, head1 = 0, head2 = 0, head3 = 0; // first 4 values, folded last
let mod = 0;
let ok = true;

for (let i = 0; i < buf.length; i++) {
  const c = buf[i];
  if (c === 10) { // LF: finish the line
    let valid = 0;
    if (ok && pos >= 15 && pos <= 34) {
      let m = mod;
      m = (m * (head0 > 9 ? 100 : 10) + head0) % 97;
      m = (m * (head1 > 9 ? 100 : 10) + head1) % 97;
      m = (m * 10 + head2) % 97;
      m = (m * 10 + head3) % 97;
      valid = m === 1 ? 1 : 0;
    }
    out.push(ANSWERS[(pos < 2 ? 676 : cc) * 2 + valid]);
    pos = 0; cc = 676; mod = 0; ok = true;
    continue;
  }
  if (c === 32) continue; // spaces are stripped
  if (c >= 128) {
    // A non-ASCII character: count its first byte once, mark invalid.
    if ((c & 0xc0) !== 0x80) {
      if (pos < 2) cc = 676;
      pos++;
      ok = false;
    }
    continue;
  }
  const v = VALUE[c];
  if (pos === 0) {
    if (IS_LETTER[c]) { cc = (v - 10) * 26; head0 = v; }
    else { cc = 676; ok = false; }
  } else if (pos === 1) {
    if (IS_LETTER[c] && cc !== 676) { cc += v - 10; head1 = v; }
    else { cc = 676; ok = false; }
  } else if (pos === 2) {
    if (v >= 0 && v <= 9) head2 = v; else ok = false;
  } else if (pos === 3) {
    if (v >= 0 && v <= 9) head3 = v; else ok = false;
  } else if (v < 0) {
    ok = false;
  } else if (ok) {
    mod = (mod * (v > 9 ? 100 : 10) + v) % 97;
  }
  pos++;
}
// A final line without its LF still gets an answer.
if (pos > 0 || (buf.length > 0 && buf[buf.length - 1] !== 10)) {
  let valid = 0;
  if (ok && pos >= 15 && pos <= 34) {
    let m = mod;
    m = (m * (head0 > 9 ? 100 : 10) + head0) % 97;
    m = (m * (head1 > 9 ? 100 : 10) + head1) % 97;
    m = (m * 10 + head2) % 97;
    m = (m * 10 + head3) % 97;
    valid = m === 1 ? 1 : 0;
  }
  out.push(ANSWERS[(pos < 2 ? XX : cc) * 2 + valid]);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, name.slice(0, -3) + ".out"), out.join(""));
