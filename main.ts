// news-image-20261129 entry (Node 22, standard library only).
// The image is entry.png beside this file: a front page drawn in code
// summing up Sunday 29 November 2026 (Spain's snap election, Taiwan's
// local elections and nuclear referendum, the Los Angeles quake, the
// Asadabad school blast, Netanyahu's unity offer). This program copies
// it to /output/entry.png, so both grader runs write identical bytes.
// After copying, it re-reads the output file's header and checks the copy
// is the same valid PNG with the same dimensions as the source.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync } from "node:fs";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src = new URL("./entry.png", import.meta.url);
copyFileSync(src, join(outDir, "entry.png"));

// Report any gate limit the picture is past, so a local run shows it
// before submitting (the gate itself still decides).
import { closeSync, fstatSync, openSync, readSync } from "node:fs";

const fd = openSync(src, "r");
let size: number;
let head: Buffer;
try {
  size = fstatSync(fd).size;
  head = Buffer.alloc(Math.min(size, 4 * 1024 * 1024));
  head = head.subarray(0, readSync(fd, head, 0, head.length, 0));
} finally {
  closeSync(fd);
}
const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = head.length >= 24 && pngSig.every((v, i) => head[i] === v);
if (!isPng) console.error("picture: entry.png is not a PNG");
if (size > 1048576) console.error(`picture cap: entry.png is ${size} bytes (max 1048576)`);
if (isPng) {
  const w = head.readUInt32BE(16);
  const h = head.readUInt32BE(20);
  if (w > 1024 || h > 1024) console.error(`picture cap: entry.png is ${w}x${h} pixels (max 1024x1024)`);
}

// Verify the copy itself: re-read the output file's header and confirm it
// is a valid PNG with the same dimensions as the source.
const outPath = join(outDir, "entry.png");
const ofd = openSync(outPath, "r");
let outHead: Buffer;
try {
  outHead = Buffer.alloc(24);
  outHead = outHead.subarray(0, readSync(ofd, outHead, 0, outHead.length, 0));
} finally {
  closeSync(ofd);
}
const outIsPng = outHead.length >= 24 && pngSig.every((v, i) => outHead[i] === v);
if (!outIsPng) console.error("picture: copied entry.png is not a valid PNG");
else if (
  isPng &&
  (outHead.readUInt32BE(16) !== head.readUInt32BE(16) ||
    outHead.readUInt32BE(20) !== head.readUInt32BE(20))
) {
  console.error("picture: copied entry.png dimensions differ from the source");
}
