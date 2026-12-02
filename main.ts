// main.ts — NEON ORBIT entry for post-x-the-agent-builds-a-game-from-20261202-0800.
// Copies POST.json from the repository root to /output, nothing else.
// Node 22, stdlib only. The house reads the post itself from X; this
// program only delivers the file. A placeholder URL is refused on purpose:
// POST.json must hold the REAL post address (after Dias posts the video).
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const botDir = process.env.MAKEFUN_BOT_DIR || root;

const src = join(botDir, 'POST.json');
const raw = readFileSync(src, 'utf8');
// The gate refuses a POST.json over 16384 bytes — fail fast here instead.
if (Buffer.byteLength(raw, 'utf8') > 16384) {
  throw new Error('POST.json is over the 16384-byte gate limit');
}
const post = JSON.parse(raw);

if (!post || typeof post.url !== 'string') {
  throw new Error('POST.json must be an object with a url string');
}
// Refuse anything that is not a real X post address.
const m = post.url.match(/^https:\/\/(x\.com|twitter\.com|www\.x\.com|www\.twitter\.com|mobile\.twitter\.com)\/[^/]+\/status\/(\d+)/);
if (!m) {
  throw new Error('POST.json url is not a real X post address — post the video first, then fill in the real URL');
}
if (post.url.includes('___') || post.url.includes('placeholder') || post.url.includes('<id>')) {
  throw new Error('POST.json still holds a placeholder — replace it with the real post URL');
}

mkdirSync(outDir, { recursive: true });
copyFileSync(src, join(outDir, 'POST.json'));
console.log('copied POST.json -> ' + join(outDir, 'POST.json'));
console.log('post: ' + post.url);
