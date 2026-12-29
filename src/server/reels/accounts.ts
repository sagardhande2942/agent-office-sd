import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function accountHomes() {
  const base = path.join(os.homedir(), '.agent-office-codex');
  const homes = new Map([['default', path.resolve(process.env.CODEX_HOME || path.join(os.homedir(), '.codex'))]]);
  if (fs.existsSync(base)) {
    for (const item of fs.readdirSync(base, { withFileTypes: true })) {
      if (item.isDirectory() && /^[a-z][a-z0-9_-]{0,31}$/.test(item.name) && item.name !== 'default') {
        homes.set(item.name, path.join(base, item.name));
      }
    }
  }
  return homes;
}

export function reelEnvironment(account: string, homes = accountHomes()) {
  const home = homes.get(account);
  if (!home || !fs.existsSync(home)) throw Error('Selected Codex home is unavailable');
  return { CODEX_HOME: home };
}
