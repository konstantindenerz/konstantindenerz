/** Every text and link on the card, in one place. */
export const content = {
  name: 'KONSTΔNTIN DENERZ',
  role: 'Product Engineer · AI · Design · Full Stack',
  employer: 'Thinktecture',
  pitch: ['I build complete software products,', 'from idea to production.'],
  years: '20+ years',
  sector: 'regulated B2B',
  industries: ['insurance', 'public administration', 'energy', 'healthcare', 'finance'],
  now: 'Gen-AI products, full stack',
  cta: "Building something? Let's talk.",
  // Each address is shown as pre + handle + post, with the handle highlighted.
  // Icons are Nerd Font glyphs, used with -i only.
  links: [
    { label: 'Web', icon: '\u{f07d2}', pre: '', handle: 'konstantin-denerz', post: '.com' },
    { label: 'LinkedIn', icon: '\u{f033b}', pre: 'linkedin.com/in/', handle: 'konstantindenerz', post: '' },
    { label: 'X', icon: '\u{e8c9}', pre: 'x.com/', handle: 'kdenerz', post: '' },
    { label: 'GitHub', icon: '\u{ea84}', pre: 'github.com/', handle: 'konstantindenerz', post: '' },
    { label: 'CodePen', icon: '\u{e716}', pre: 'codepen.io/', handle: 'konstantindenerz', post: '' },
  ],
  also: {
    handle: '@konstantindenerz',
    links: [
      { label: 'YouTube', url: 'https://youtube.com/@konstantindenerz' },
      { label: 'Bluesky', url: 'https://bsky.app/profile/konstantindenerz.bsky.social' },
    ],
  },
  command: ['npx', 'konstantindenerz'],
};

export const href = (link) => `https://${link.pre}${link.handle}${link.post}`;
