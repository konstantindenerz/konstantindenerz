import { mix } from '../ansi.js';
import { Canvas } from '../braille.js';
import { infoBlock, palette, qrBlock } from '../parts.js';

const COLS = 60;
const ROWS = 10;
const FRAMES = 26;

// The banner is a small screen with its own background, so it looks the
// same on dark and light terminals.
const SCREEN = '#0b0f1a';
const GLASS = '#3fa7a0';
const GRID = '#33486a';

// Camera looks down the corridor; dots are square, so one focal length serves both axes.
const VX = COLS;
const VY = 24;
const FOCAL = 34;
const EYE = 1;
const project = (x, y, z) => [VX + (FOCAL * x) / z, VY - (FOCAL * (y - EYE)) / z];

// Towers on both sides of the corridor: side (-1 left, 1 right), inner and
// outer wall (distance from the middle), near and far depth, height, and
// whether a coral data trace runs around the corner.
const TOWERS = [
  { side: -1, xi: 1.6, xo: 4.6, z0: 2.0, z1: 3.0, h: 2.1, trace: true },
  { side: 1, xi: 1.5, xo: 4.6, z0: 2.3, z1: 3.4, h: 1.7 },
  { side: -1, xi: 1.3, xo: 2.6, z0: 3.8, z1: 5.0, h: 2.9 },
  { side: 1, xi: 1.35, xo: 3.0, z0: 4.2, z1: 5.6, h: 3.6, trace: true },
  { side: -1, xi: 1.2, xo: 2.4, z0: 6.0, z1: 8.0, h: 2.0 },
  { side: 1, xi: 1.2, xo: 2.4, z0: 6.6, z1: 8.4, h: 2.6 },
  { side: -1, xi: 1.3, xo: 3.0, z0: 9.5, z1: 12.0, h: 4.2, trace: true },
  { side: 1, xi: 1.25, xo: 3.0, z0: 10.0, z1: 13.0, h: 3.4 },
].sort((a, b) => b.z0 - a.z0);

// Fixed scatter of faint dots in the sky.
const STARS = [
  [7, 3], [19, 9], [31, 2], [44, 6], [52, 12], [58, 4], [66, 9], [73, 2],
  [81, 7], [92, 3], [101, 10], [109, 5], [116, 1], [38, 13], [86, 14],
];

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (t) => 1 - Math.pow(1 - clamp(t), 3);

function backdrop(cv) {
  for (const [x, y] of STARS) cv.dot(x, y, GRID);
  for (const z of [2.4, 2.9, 3.6, 4.6, 6, 8.5, 13]) {
    cv.line(project(-1.1, 0, z), project(1.1, 0, z), GRID, 2);
  }
  for (const x of [-1.1, -0.55, 0, 0.55, 1.1]) {
    cv.line(project(x, 0, 2.1), project(x, 0, 40), GRID);
  }
}

function tower(cv, t, grow) {
  const h = t.h * grow;
  if (h < 0.05) return;
  const near = clamp(1 - (t.z0 - 2) / 13, 0.35, 1);
  const edge = mix(SCREEN, palette.cyan, near);
  const pane = mix(SCREEN, palette.cyan, near * 0.55);
  const xi = t.side * t.xi;
  const xo = t.side * t.xo;

  // Wall facing the corridor.
  const wall = [project(xi, 0, t.z0), project(xi, h, t.z0), project(xi, h, t.z1), project(xi, 0, t.z1)];
  cv.fill(wall, mix(SCREEN, GLASS, 0.22 * near));
  for (let z = t.z0 + 0.5; z < t.z1 - 0.1; z += 0.5) {
    cv.line(project(xi, 0, z), project(xi, h, z), pane, 3);
  }
  cv.line(wall[1], wall[2], edge);
  cv.line(wall[2], wall[3], pane, 2);

  // Front, facing the camera.
  const front = [project(xi, 0, t.z0), project(xi, h, t.z0), project(xo, h, t.z0), project(xo, 0, t.z0)];
  cv.fill(front, mix(SCREEN, GLASS, 0.42 * near));
  for (let x = t.xi + 0.55; x < t.xo; x += 0.55) {
    cv.line(project(t.side * x, 0, t.z0), project(t.side * x, h, t.z0), pane, 3);
  }
  cv.line(front[0], front[1], edge);
  cv.line(front[1], front[2], edge);

  if (t.trace && grow > 0.6) {
    const y = h * 0.58;
    const color = mix(SCREEN, palette.coral, near);
    cv.line(project(xo, y, t.z0), project(xi, y, t.z0), color);
    cv.line(project(xi, y, t.z0), project(xi, y, t.z1), color);
  }
}

function scene(progress) {
  const cv = new Canvas(COLS, ROWS);
  backdrop(cv);
  // The coral tower at the vanishing point is the target of the flight.
  const core = 5 * ease(progress * 1.4);
  if (core > 0.05) {
    const z = 14;
    const box = [project(-1, 0, z), project(-1, core, z), project(1, core, z), project(1, 0, z)];
    cv.fill(box, mix(SCREEN, palette.coral, 0.4));
    box.forEach((pt, i) => cv.line(pt, box[(i + 1) % 4], palette.coral));
  }
  TOWERS.forEach((t, i) => {
    // Far towers rise first, the near ones last.
    const delay = (i / TOWERS.length) * 0.45;
    tower(cv, t, ease((progress - delay) / 0.55));
  });
  return cv;
}

const banner = (ctx, progress) => scene(progress).lines(ctx.p, SCREEN);

/** Braille skyline on top, the text block below. */
export function render(ctx) {
  const lines = [...banner(ctx, 1), '', ...infoBlock(ctx)];
  if (ctx.qr) lines.push(...qrBlock(ctx, COLS));
  return lines;
}

/** Frames of the banner growing in, for the intro on interactive terminals. */
export function intro(ctx) {
  const frames = [];
  for (let i = 0; i < FRAMES; i++) frames.push(banner(ctx, i / (FRAMES - 1)));
  return { frames, delay: 38 };
}
