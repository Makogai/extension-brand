import fs from 'node:fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const brandRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function readBrandFile(name) {
  return fs.readFile(path.join(brandRoot, 'css', name), 'utf8');
}

/** Write dist/popup/popup.css = brand popup + optional app.css */
export async function writeDistPopupCss(rootDir, appCssPath = 'src/popup/app.css') {
  const brandPopup = await readBrandFile('popup.css');
  const appFull = path.join(rootDir, appCssPath);
  let appCss = '';
  try {
    appCss = await fs.readFile(appFull, 'utf8');
  } catch {
    /* no app.css */
  }
  const outDir = path.join(rootDir, 'dist/popup');
  await fs.mkdir(outDir, { recursive: true });
  const combined = appCss.trim() ? `${brandPopup.trimEnd()}\n\n${appCss.trimStart()}` : brandPopup;
  await fs.writeFile(path.join(outDir, 'popup.css'), combined);
}

/** Copy brand docs.css → docs/styles.css */
export async function copyDocsCss(rootDir) {
  const docsCss = await readBrandFile('docs.css');
  await fs.writeFile(path.join(rootDir, 'docs/styles.css'), docsCss);
}
