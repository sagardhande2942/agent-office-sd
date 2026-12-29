import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import type { ReelProfile } from '../../shared/reel-profiles.js';
import { resolveCommand } from '../workers/process.js';

type Window = { usedPercent?: number; windowDurationMins?: number; resetsAt?: number };
type Limits = { primary?: Window; secondary?: Window; spendControlReached?: boolean; rateLimitReachedType?: string };

export function summarize(name: string, limits?: Limits): ReelProfile {
  const windows: ReelProfile['windows'] = [];
  let exhausted = !!(limits?.spendControlReached || limits?.rateLimitReachedType);
  for (const window of [limits?.primary, limits?.secondary]) {
    const used = window?.usedPercent;
    if (typeof used !== 'number' || !Number.isFinite(used) || used < 0) continue;
    if (used >= 100) exhausted = true;
    const minutes = window?.windowDurationMins;
    if (typeof minutes !== 'number' || minutes <= 0) continue;
    windows.push({ minutes, left: Math.max(0, 100 - used), reset: window?.resetsAt });
  }
  return { name, windows, state: exhausted ? 'empty' : windows.length ? 'ready' : 'unknown' };
}

// Ask Codex for account metadata only. No conversation, auth files or raw responses go to the UI.
export function probe(name: string, home: string): Promise<ReelProfile> {
  return new Promise(resolve => {
    let fallback: ReelProfile = { name, state: 'unavailable', windows: [] };
    if (!existsSync(home)) return resolve({ name, state: 'signed-out', windows: [] });
    const file = resolveCommand('codex');
    if (!file) return resolve(fallback);
    const env: NodeJS.ProcessEnv = { ...process.env, CODEX_HOME: home };
    delete env.CODEX_THREAD_ID;
    delete env.CODEX_INTERNAL_ORIGINATOR_OVERRIDE;
    const child = spawn(file, ['app-server'], { env, windowsHide: true, stdio: ['pipe','pipe','ignore'] });
    let done = false;
    const timer = setTimeout(() => finish(), 12000);
    function finish(value = fallback) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      child.stdin.end();
      child.kill();
      resolve(value);
    }
    const send = (method: string, id?: number, params?: object) =>
      child.stdin.write(JSON.stringify({ method, id, params }) + '\n');
    child.on('error', () => finish());
    child.on('close', () => finish());
    child.stdin.on('error', () => finish());
    child.stdout.on('error', () => finish());
    createInterface({ input: child.stdout }).on('line', line => {
      if (done) return;
      try {
        const { id, result, error } = JSON.parse(line);
        if (id == null) return;
        if (error) return finish();
        if (id === 1) {
          send('initialized');
          send('account/read', 2, { refreshToken: false });
        } else if (id === 2) {
          if (result.account === null) return finish({ name, state: 'signed-out', windows: [] });
          if (!result.account?.type) return finish();
          fallback = summarize(name);
          if (result.account.type !== 'chatgpt') return finish();
          send('account/rateLimits/read', 3);
        } else if (id === 3) {
          finish(summarize(name, result.rateLimitsByLimitId?.codex ?? result.rateLimits));
        }
      } catch { finish(); }
    });
    send('initialize', 1, { clientInfo: { name: 'agent_office', version: '1' } });
  });
}

export function profileReader(read = probe) {
  const cache = new Map<string, { until: number; result: Promise<ReelProfile> }>();
  return (name: string, home: string) => {
    const key = JSON.stringify([name, home]);
    const now = Date.now();
    const hit = cache.get(key);
    if (hit && hit.until > now) return hit.result;
    for (const [k, value] of cache) if (value.until <= now) cache.delete(k);
    const result = read(name, home).catch((): ReelProfile => ({ name, state:'unavailable', windows:[] }));
    cache.set(key, { until: now + 30000, result });
    return result;
  };
}

export async function listProfiles(homes: Map<string,string>, read: ReturnType<typeof profileReader>) {
  const entries = [...homes];
  const profiles: ReelProfile[] = [];
  for (let i = 0; i < entries.length; i += 5) {
    profiles.push(...await Promise.all(entries.slice(i, i + 5).map(([name, home]) => read(name, home))));
  }
  return profiles;
}
