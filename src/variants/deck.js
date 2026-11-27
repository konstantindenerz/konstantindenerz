import { pad, spread } from '../ansi.js';
import { address, alsoLine, commandLine, linkLabel, qrBlock } from '../parts.js';

const W = 60;
const HALF = 29;

// Career stations, placed to scale on a 60-column strip.
const TIMELINE = [
  { year: '2007', col: 0, role: ['Engineer', ''] },
  { year: '2011', col: 13, role: ['Architect', 'Team lead'] },
  { year: '2016', col: 26, role: ['Consultant · Lead', 'at Thinktecture'] },
  { year: '2026', col: 52, role: ['Product', 'Engineer'] },
];

function timeline({ s }) {
  const last = TIMELINE.length - 1;
  let bar = '';
  TIMELINE.forEach((t, i) => {
    if (i === last) {
      bar += s.accent(`${t.year} ━━▸`);
      return;
    }
    const span = TIMELINE[i + 1].col - t.col - 6;
    bar += `${t.year} ${s.deco('━'.repeat(span))} `;
  });
  const labels = [0, 1].map((n) => {
    let line = '';
    let col = 0;
    TIMELINE.forEach((t, i) => {
      const text = t.role[n];
      const styled = i === last ? s.accent(text) : n ? s.muted(text) : text;
      line += ' '.repeat(t.col - col) + styled;
      col = t.col + [...text].length;
    });
    return line;
  });
  return [bar, ...labels];
}

const heading = ({ s }, title, w) => s.muted(`── ${title} ${'─'.repeat(w - title.length - 4)}`);

/** Terminal dashboard in the look of a TUI: header, timeline, two panels, key-cap links. */
export function render(ctx) {
  const { c, p, s } = ctx;
  const rule = s.muted('─'.repeat(W));
  // Explicit colors on both layers, so the caps read on dark and light terminals.
  const capWidth = ctx.icons ? 12 : 10;
  const keycap = (text) => p.bg('#3b4261')(p.fg('#e4e8f5')(text));
  const spaced = c.name.split(' ').map((word) => [...word].join(' ')).join('   ');

  const track = [c.years, 'idea to production', c.sector];
  const industries = [c.industries[0], c.industries[1], c.industries.slice(2).join(' · ')];

  const L = [
    spread(s.strong(spaced), s.muted('[Card]'), W),
    spread(c.role, s.muted('@ ' + c.employer), W),
    rule,
    ...timeline(ctx),
    '',
    `${s.accent('▸')} ${s.muted('Now building')}  ${c.now}`,
    '',
    `${heading(ctx, 'Track', HALF)}  ${heading(ctx, 'Industries', HALF)}`,
    ...track.map((line, i) => `${pad(line, HALF)}  ${industries[i]}`),
    rule,
    spread(s.accent(s.strong(c.cta)), commandLine(ctx), W),
    '',
    ...c.links.map((link) => {
      const label = linkLabel(ctx, link);
      const cap = p.on ? keycap(s.strong(pad(` ${label} `, capWidth))) : pad(label, capWidth);
      return `${cap} ${address(ctx, link)}`;
    }),
    alsoLine(ctx),
  ];
  if (ctx.qr) L.push(...qrBlock(ctx, W));
  return L;
}
