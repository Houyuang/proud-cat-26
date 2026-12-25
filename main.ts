import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";

// The entry is a single wordless picture: a proud cat beside the flowerpot
// it definitely did not knock over. This program just delivers the image
// to /output/entry.png, where the sealed scorer checks it is a whole
// PNG or JPEG, at most 1 MiB and 1024x1024.
const candidates = [
  ...new Set([
    join(dirname(process.argv[1] || "."), "entry.jpg"),
    join(process.cwd(), "entry.jpg"),
  ]),
];
const src = candidates.find((p) => existsSync(p));
if (!src) throw new Error("entry.jpg not found next to main.ts or in cwd");

const bytes = statSync(src).size;
if (bytes > 1024 * 1024) {
  throw new Error(`entry.jpg is ${bytes} bytes, over the 1 MiB gate`);
}
const head = readFileSync(src).subarray(0, 3);
const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
if (!isJpeg) throw new Error("entry.jpg is not a JPEG");

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(src, dest);
console.log(`wrote ${dest} (${bytes} bytes)`);
