import { center, pad, width } from './ansi.js';
import { href } from './content.js';
import { qrLines } from './qr.js';

/** Brand colors of konstantin-denerz.com, plus a grey that reads on dark and light. */
export const palette = {
  coral: '#E86756',
  cyan: '#75e4ee',
  grey: '#8a8a8a',
};

export const styles = (p) => ({
  accent: p.fg(palette.coral),
  deco: p.fg(palette.cyan),
  muted: p.fg(palette.grey),
  strong: p.bold,
});

export const nameLine = ({ c, s }) => `${s.accent('>')} ${s.strong(c.name)}${s.accent('█')}`;

export const address = ({ p, s }, link) =>
  p.link(href(link), `${s.muted('https://')}${link.pre}${s.accent(link.handle)}${link.post}`);

/** Link label, with its Nerd Font icon in front when icons are on. */
export const linkLabel = (ctx, link) => (ctx.icons ? `${link.icon} ${link.label}` : link.label);

/** One row per link: label, then the address. */
export function linkRows(ctx, labelWidth) {
  return ctx.c.links.map(
    (link) => `${ctx.s.muted(pad(linkLabel(ctx, link), labelWidth))}${address(ctx, link)}`,
  );
}

export function alsoLine({ c, p, s }) {
  const names = c.also.links.map((l) => p.link(l.url, l.label)).join(s.muted(' and '));
  return `${s.muted('Also on ')}${names}${s.muted(': ')}${c.also.handle}`;
}

export const commandLine = ({ c, s }) =>
  `${s.muted('$')} ${c.command[0]} ${s.accent(c.command[1])}`;

/** Label column plus value; continuation lines pass an empty label. */
const row = (ctx, labelWidth, label, value) => `${ctx.s.muted(pad(label, labelWidth))}${value}`;

/** The text block under a banner: who, what, proof, call, links. */
export function infoBlock(ctx) {
  const { c, s } = ctx;
  const lw = 11;
  return [
    nameLine(ctx),
    `  ${c.role} ${s.muted('@ ' + c.employer)}`,
    '',
    s.strong(c.pitch.join(' ')),
    '',
    row(ctx, lw, c.years, `${c.sector}${s.muted(' · ')}${c.industries.slice(0, 2).join(', ')},`),
    row(ctx, lw, '', c.industries.slice(2).join(', ')),
    row(ctx, lw, 'Now', c.now),
    '',
    s.accent(s.strong(c.cta)),
    '',
    ...linkRows(ctx, lw),
    alsoLine(ctx),
    '',
    commandLine(ctx),
  ];
}

/** QR code block, centered in `w` columns, with a blank line above. */
export const qrBlock = (ctx, w) => ['', ...qrLines().map((line) => center(line, w))];

/** Plain list for terminals too narrow for the full card. */
export function compactCard(ctx) {
  const { c, s } = ctx;
  const L = [
    `${s.accent('>')} ${s.strong(c.name)}`,
    c.role,
    s.muted('@ ' + c.employer),
    '',
    ...c.pitch.map((line) => s.strong(line)),
    '',
    `${c.years} · ${c.sector}`,
    `Now: ${c.now}`,
    '',
    s.accent(s.strong(c.cta)),
    '',
    ...c.links.map((link) => address(ctx, link)),
    '',
    commandLine(ctx),
  ];
  if (ctx.qr) L.push(...qrBlock(ctx, Math.max(...L.map(width))));
  return L;
}
