import { colorMode, painter } from './ansi.js';
import { content } from './content.js';
import { compactCard, styles } from './parts.js';
import * as deck from './variants/deck.js';
import * as gibson from './variants/gibson.js';

export const variants = { deck, gibson };

const MARGIN = '   ';
// Card width (60) plus margin; below this the compact list is used.
const FULL_WIDTH = 64;

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function play(out, { frames, delay }) {
  const rows = frames[0].length;
  const restore = () => out.write('\x1b[?25h');
  const abort = () => {
    restore();
    out.write('\n'.repeat(rows));
    process.exit(130);
  };
  process.once('SIGINT', abort);
  out.write('\x1b[?25l');
  for (const lines of frames) {
    // Synchronized output keeps a frame from tearing where the terminal supports it.
    out.write(`\x1b[?2026h${lines.map((line) => MARGIN + line).join('\n')}\n\x1b[?2026l\x1b[${rows}A`);
    await sleep(delay);
  }
  restore();
  process.removeListener('SIGINT', abort);
}

export async function run({ variant, qr, icons, still }, out = process.stdout, env = process.env) {
  const v = variants[variant];
  const p = painter(colorMode(out, env));
  const columns = out.columns || parseInt(env.COLUMNS, 10) || 80;
  const ctx = { c: content, p, s: styles(p), qr, icons, columns };
  const narrow = columns < FULL_WIDTH;
  const margin = narrow ? '' : MARGIN;
  const lines = narrow ? compactCard(ctx) : v.render(ctx);

  out.write('\n');
  if (v.intro && !narrow && !still && out.isTTY && p.on && !env.CI) {
    await play(out, v.intro(ctx));
  }
  out.write(lines.map((line) => (line ? margin + line : line)).join('\n') + '\n\n');
}
