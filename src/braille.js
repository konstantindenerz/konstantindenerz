import { rgb } from './ansi.js';

// Dot bits of a Braille cell, indexed [row][column].
const BITS = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
];

const inside = (pts, x, y) => {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

/** Dot canvas: 2x4 dots per character cell, one foreground and tint per cell. */
export class Canvas {
  constructor(cols, rows) {
    this.cols = cols;
    this.rows = rows;
    this.w = cols * 2;
    this.h = rows * 4;
    this.bits = new Uint8Array(cols * rows);
    this.fg = new Array(cols * rows).fill(null);
    this.tint = new Array(cols * rows).fill(null);
  }

  dot(x, y, color) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y >> 2) * this.cols + (x >> 1);
    this.bits[i] |= BITS[y & 3][x & 1];
    this.fg[i] = color;
  }

  /** Line between two points; `gap` > 1 draws every gap-th dot only. */
  line([x0, y0], [x1, y1], color, gap = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      if (i % gap) continue;
      this.dot(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, color);
    }
  }

  /** Solid polygon: removes the dots behind it and tints the cells it covers. */
  fill(pts, tint) {
    const xs = pts.map((q) => q[0]);
    const ys = pts.map((q) => q[1]);
    const x0 = Math.max(0, Math.floor(Math.min(...xs)));
    const x1 = Math.min(this.w - 1, Math.ceil(Math.max(...xs)));
    const y0 = Math.max(0, Math.floor(Math.min(...ys)));
    const y1 = Math.min(this.h - 1, Math.ceil(Math.max(...ys)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(pts, x + 0.5, y + 0.5)) continue;
        const i = (y >> 2) * this.cols + (x >> 1);
        this.bits[i] &= ~BITS[y & 3][x & 1];
      }
    }
    for (let cy = y0 >> 2; cy <= y1 >> 2; cy++) {
      for (let cx = x0 >> 1; cx <= x1 >> 1; cx++) {
        if (inside(pts, cx * 2 + 1, cy * 4 + 2)) this.tint[cy * this.cols + cx] = tint;
      }
    }
  }

  /** One string per row. Cells without a tint get `background`. */
  lines(p, background) {
    const out = [];
    for (let cy = 0; cy < this.rows; cy++) {
      let line = '';
      let last = '';
      for (let cx = 0; cx < this.cols; cx++) {
        const i = cy * this.cols + cx;
        const ch = this.bits[i] ? String.fromCharCode(0x2800 + this.bits[i]) : ' ';
        if (p.on) {
          const bg = rgb(this.tint[i] || background);
          const fg = rgb(this.fg[i] || background);
          const style = `${p.bgCode(bg)};${p.fgCode(fg)}`;
          if (style !== last) line += `\x1b[${style}m`;
          last = style;
        }
        line += ch;
      }
      out.push(p.on ? line + '\x1b[0m' : line);
    }
    return out;
  }
}
