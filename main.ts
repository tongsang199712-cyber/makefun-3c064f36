// Whitespace Squeezer: fastest Node 22 normalizer.
//
// One pass over the raw bytes, compacting in place.  Blanks are space
// (32) and tab (9); a run between two other characters of a line becomes
// one space, a run at either end of a line vanishes, and every other
// byte (UTF-8 text included) is copied unchanged, so no decoding is
// needed at all.  Reading and writing are single synchronous calls and
// the output is a subarray of the input buffer: nothing is allocated
// beyond the one buffer.  A byte loop measured faster than a native
// regular-expression version on an 8 MB file of short lines with dense
// blank runs, and it has no quadratic case on very long runs.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const name = readdirSync("/input")[0];
const buffer = readFileSync("/input/" + name);
let write = 0;
let pendingSpace = false;
let lineStart = true;
for (let read = 0; read < buffer.length; read++) {
  const byte = buffer[read];
  if (byte === 10) {
    pendingSpace = false;
    buffer[write++] = 10;
    lineStart = true;
  } else if (byte === 32 || byte === 9) {
    if (!lineStart) {
      pendingSpace = true;
    }
  } else {
    if (pendingSpace) {
      buffer[write++] = 32;
      pendingSpace = false;
    }
    buffer[write++] = byte;
    lineStart = false;
  }
}
writeFileSync("/output/" + name.replace(/\.in$/, ".out"),
  buffer.subarray(0, write));
