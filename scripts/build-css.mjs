/**
 * One-time maintainer script: re-split CSS from session-copy when updating the brand package.
 * Run from packages/brand: node scripts/build-css.mjs
 */
import fs from 'node:fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const brandDir = path.resolve(__dirname, '..');
const sessionCopy = path.resolve(brandDir, '../../../session-copy');
const cssDir = path.join(brandDir, 'css');

const popupLines = (await fs.readFile(path.join(sessionCopy, 'src/popup/popup.css'), 'utf8')).split(
  /\r?\n/
);
const docsLines = (await fs.readFile(path.join(sessionCopy, 'docs/styles.css'), 'utf8')).split(/\r?\n/);

// Lines 1–193 tokens; 195–581 + 1046–end generic popup; 582–1045 session-copy only
const tokens = popupLines.slice(0, 193).join('\n');
const popupBase =
  popupLines.slice(194, 581).join('\n') + '\n' + popupLines.slice(1045).join('\n');
const sessionCopyApp = popupLines.slice(581, 1045).join('\n');

// Docs: skip duplicate token block (lines 1–77), keep site layout
const docsBody = docsLines.slice(77).join('\n');

const docsTokensExtra = `
  /* Docs site */
  --color-header-bg: rgba(248, 250, 255, 0.92);
  --color-badge-bg: rgba(255, 255, 255, 0.92);
`;

let tokensOut = tokens.replace(
  '  --dur: 180ms;\n}',
  `  --dur: 180ms;${docsTokensExtra}\n}`
);

tokensOut = tokensOut.replace(
  '    --shadow-toggle-thumb: 0 1px 3px rgba(0, 0, 0, 0.45);\n  }\n}',
  `    --shadow-toggle-thumb: 0 1px 3px rgba(0, 0, 0, 0.45);
    --color-header-bg: rgba(12, 18, 32, 0.92);
    --color-badge-bg: rgba(21, 29, 46, 0.92);
  }\n}`
);

tokensOut = tokensOut.replace(
  '  --shadow-toggle-thumb: 0 1px 3px rgba(0, 0, 0, 0.45);\n}\n\n*,',
  `  --shadow-toggle-thumb: 0 1px 3px rgba(0, 0, 0, 0.45);
  --color-header-bg: rgba(12, 18, 32, 0.92);
  --color-badge-bg: rgba(21, 29, 46, 0.92);
}

*,`
);

await fs.mkdir(cssDir, { recursive: true });
await fs.mkdir(path.join(brandDir, 'examples'), { recursive: true });
const tokensFinal = tokensOut
  .replace(/^\/\*.*?\*\/\n/, '/* Makogai extension brand tokens */\n')
  .trimEnd();
const popupBaseFinal = popupBase.trimStart();

await fs.writeFile(path.join(cssDir, 'tokens.css'), tokensFinal + '\n');
await fs.writeFile(path.join(cssDir, 'popup-base.css'), popupBaseFinal);
await fs.writeFile(path.join(cssDir, 'popup.css'), `${tokensFinal}\n\n${popupBaseFinal}\n`);
await fs.writeFile(path.join(cssDir, 'docs.css'), `${tokensFinal}\n\n${docsBody.trimStart()}\n`);
await fs.writeFile(
  path.join(brandDir, 'examples/session-copy-app.css'),
  sessionCopyApp.trimStart()
);

console.log('Wrote css/tokens.css, popup-base.css, popup.css, docs.css');
console.log('Wrote examples/session-copy-app.css');
