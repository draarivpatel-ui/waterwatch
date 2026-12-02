import { accessSync, constants } from 'node:fs';
import { delimiter, join } from 'node:path';

const MAC_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PATH_NAMES = ['google-chrome', 'chromium', 'chromium-browser', 'chrome-headless-shell', 'headless_shell', 'chrome'];
const ABSOLUTE_CANDIDATES = [
  MAC_CHROME,
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

function executable(file) {
  try {
    accessSync(file, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function pathLookup(name, pathValue) {
  for (const dir of String(pathValue ?? '').split(delimiter)) {
    if (!dir) continue;
    const candidate = join(dir, name);
    if (executable(candidate)) return candidate;
  }
  return null;
}

export function resolveChromePath(env = process.env) {
  const explicit = env.WW_CHROME_PATH ?? env.CHROME_PATH ?? env.CHROME_BIN;
  if (explicit) {
    if (executable(explicit)) return explicit;
    throw new Error(`Chrome executable is not runnable: ${explicit}`);
  }
  for (const candidate of ABSOLUTE_CANDIDATES) {
    if (executable(candidate)) return candidate;
  }
  for (const name of PATH_NAMES) {
    const found = pathLookup(name, env.PATH);
    if (found) return found;
  }
  throw new Error('Chrome or Chromium was not found. Set WW_CHROME_PATH or CHROME_PATH to the executable.');
}
