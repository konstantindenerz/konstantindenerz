#!/usr/bin/env node

import {run, variants} from './src/card.js';

const DEFAULT_VARIANT = 'gibson';

const args = process.argv.slice(2);
const has = (...flags) => flags.some((flag) => args.includes(flag));

if (has('-h', '--help')) {
    console.log(`
Usage: npx konstantindenerz@latest [options]

Options:
   -q                     Show the QR code
   -i                     Show icons (requires a Nerd Font)
   -a                     Show icons and the QR code
   -v, --variant <name>   Card design: gibson (default) or deck
   --static               Skip the intro animation
   -h, --help             Show this help

Colors follow NO_COLOR and FORCE_COLOR.
`);
    process.exit(0);
}

let variant = DEFAULT_VARIANT;
const variantAt = args.findIndex((arg) => arg === '-v' || arg === '--variant' || arg.startsWith('--variant='));
if (variantAt !== -1) {
    const arg = args[variantAt];
    variant = arg.includes('=') ? arg.split('=')[1] : args[variantAt + 1];
}

if (!Object.keys(variants).includes(variant)) {
    console.error(`Unknown variant "${variant || ''}". Choose one of: ${Object.keys(variants).join(', ')}`);
    process.exit(1);
}

await run({
    variant,
    qr: has('-q', '-a'),
    icons: has('-i', '-a'),
    still: has('--static'),
});
