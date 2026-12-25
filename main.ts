// Whitespace Squeezer: fastest Node 22 normalizer.
//
// The job: in every line, a run of spaces and tabs between two other
// characters becomes one space, and a run at either end of a line
// vanishes.  Every other byte, UTF-8 text included, is copied
// unchanged, and the line structure (including a missing final
// newline) is preserved exactly.
//
// One pass over the raw bytes, compacting in place, does this with no
// decoding at all: blanks are just bytes 32 and 9, newline is byte 10,
// and multi-byte characters never contain those values.  Reading and
// writing are single synchronous calls and the output is a subarray of
// the input buffer, so nothing is allocated beyond the one buffer.  A
// byte loop measured faster than a native regular-expression version
// on an 8 MB file of short lines with dense blank runs, and it has no
// quadratic case on very long runs.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const NEWLINE = 10;
const SPACE = 32;
const TAB = 9;

const name = readdirSync("/input")[0];
const buffer = readFileSync("/input/" + name);
let write = 0;
let pendingSpace = false;
let lineStart = true;
for (let read = 0; read < buffer.length; read++) {
  const byte = buffer[read];
  if (byte === NEWLINE) {
    pendingSpace = false;
    buffer[write++] = NEWLINE;
    lineStart = true;
  } else if (byte === SPACE || byte === TAB) {
    if (!lineStart) {
      pendingSpace = true;
    }
  } else {
    if (pendingSpace) {
      buffer[write++] = SPACE;
      pendingSpace = false;
    }
    buffer[write++] = byte;
    lineStart = false;
  }
}
const output = buffer.subarray(0, write);
writeFileSync("/output/" + name.replace(/\.in$/, ".out"), output);
