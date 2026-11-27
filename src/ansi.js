const ESC = '\x1b';

/** 'true' (24-bit), '256' or 'none', following NO_COLOR and FORCE_COLOR. */
export function colorMode(stream = process.stdout, env = process.env) {
  if (env.NO_COLOR) return 'none';
  const force = env.FORCE_COLOR;
  if (force !== undefined && force !== '') {
    if (force === '0' || force === 'false') return 'none';
    return force === '3' ? 'true' : '256';
  }
  if (!stream.isTTY || env.TERM === 'dumb') return 'none';
  return /truecolor|24bit/i.test(env.COLORTERM || '') ? 'true' : '256';
}

export function rgb(color) {
  if (Array.isArray(color)) return color;
  const n = parseInt(color.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mix(a, b, t) {
  const [x, y] = [rgb(a), rgb(b)];
  return x.map((v, i) => Math.round(v + (y[i] - v) * t));
}

// xterm 256 palette: a 6x6x6 color cube plus a 24-step grey ramp.
const CUBE = [0, 95, 135, 175, 215, 255];
const nearest = (v) => CUBE.reduce((best, level, i) => (Math.abs(level - v) < Math.abs(CUBE[best] - v) ? i : best), 0);
const distance = (a, b) => a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0);

function to256(color) {
  const [r, g, b] = color.map(nearest);
  const cube = [CUBE[r], CUBE[g], CUBE[b]];
  const step = Math.min(23, Math.max(0, Math.round(((color[0] + color[1] + color[2]) / 3 - 8) / 10)));
  const grey = 8 + step * 10;
  return distance(color, [grey, grey, grey]) < distance(color, cube) ? 232 + step : 16 + 36 * r + 6 * g + b;
}

export function painter(mode) {
  const on = mode !== 'none';
  const code = (color, base) => {
    const c = rgb(color);
    return mode === 'true' ? `${base};2;${c[0]};${c[1]};${c[2]}` : `${base};5;${to256(c)}`;
  };
  const sgr = (open, close) => (s) => (on ? `${ESC}[${open}m${s}${ESC}[${close}m` : s);
  return {
    mode,
    on,
    /** Raw SGR parameters, for callers that batch their own escape codes. */
    fgCode: (color) => code(color, 38),
    bgCode: (color) => code(color, 48),
    fg: (color) => sgr(code(color, 38), 39),
    bg: (color) => sgr(code(color, 48), 49),
    bold: sgr(1, 22),
    inverse: sgr(7, 27),
    /** OSC 8 hyperlink; terminals without support show the text only. */
    link: (url, text) => (on ? `${ESC}]8;;${url}${ESC}\\${text}${ESC}]8;;${ESC}\\` : text),
  };
}

const CONTROL = /\x1b\[[0-9;?]*[A-Za-z]|\x1b\]8;;[^\x1b]*\x1b\\/g;

export const strip = (s) => s.replace(CONTROL, '');

/** Visible width. Every glyph the card uses is one cell wide. */
export const width = (s) => [...strip(s)].length;

export const pad = (s, w) => s + ' '.repeat(Math.max(0, w - width(s)));

export const center = (s, w) => {
  const left = Math.max(0, Math.floor((w - width(s)) / 2));
  return pad(' '.repeat(left) + s, w);
};

/** Left and right text on one line of width w. */
export const spread = (left, right, w) =>
  left + ' '.repeat(Math.max(1, w - width(left) - width(right))) + right;
