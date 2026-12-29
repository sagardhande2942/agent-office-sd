import { listProfiles, profileReader } from './profiles.js';
import { selectable, profileLabel } from '../../shared/reel-profiles.js';
import fs from 'node:fs';
import path from 'node:path';
import { nextFreeSeat } from '../../shared/layout.js';
import type { Route } from '../http/router.js';
import { readBody, send } from '../http/util.js';
import { accountHomes, reelEnvironment } from './accounts.js';

export function readReel(dir: string, slug: string) {
  if (!/^[a-z][a-z0-9-]{0,47}$/.test(slug)) throw Error('Choose a valid reel slug.');
  const folder = path.join(dir, 'reels', slug);
  for (const item of [path.dirname(folder), folder, path.join(folder, 'reel.json')]) {
    if (!fs.existsSync(item) || fs.lstatSync(item).isSymbolicLink()) throw Error('Missing reel or linked directory.');
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(folder, 'reel.json'), 'utf8'));
  if (manifest.id !== slug || !Array.isArray(manifest.shots) || !manifest.shots.length) throw Error('Invalid reel manifest.');
  const seen = new Set<string>();
  return manifest.shots.map(({ id, frames }: { id: string; frames: number }) => {
    if (typeof id !== 'string' || !/^S[0-9]{2,4}$/.test(id) || seen.has(id) || !Number.isSafeInteger(frames) || frames < 1) {
      throw Error('Invalid or duplicate shot.');
    }
    seen.add(id);
    const scene = path.join(folder, 'scenes', id + '.blend');
    return { id, frames, saved: !!fs.statSync(scene, { throwIfNoEntry: false })?.isFile() && fs.statSync(scene).size > 0 };
  }) as { id: string; frames: number; saved: boolean }[];
}

export function reelBrief(slug: string, role: string, frames: number, direction: string) {
  const shared = [
    'FactForge reel ' + slug + '. Work from the local floor. Read AGENTS.md, the pinned production guide, and the reel script, storyboard, reel.json and STATUS.md.',
    'Follow the studio workflow. Use only Baku for Blender and Baku Edit for assembly. No git operations, publishing, approval or cleanup.',
    'Direction: ' + direction,
  ];
  if (role === 'lead') {
    shared.push('Review each saved scene against the brief and shot timings. Check vertical previews, request fixes if needed, then serialize GPU rendering and assemble the selected takes in Baku Edit.',
      'Save a playable MP4 preview under drafts in a new revision folder. Verify duration and framing and update STATUS.md with the cut path and blockers. Stop for human review.');
  } else {
    shared.push('Own only ' + role + ' (' + frames + ' frames), shots/' + role + '.js and scenes/' + role + '.blend in this reel.',
      'Inspect session ' + slug + '-' + role.toLowerCase() + ' before work. Save the editable shot and report the handoff. Leave GPU rendering, STATUS.md and assembly to the lead.');
  }
  return shared.join('\n');
}

export function createReelRoute(read = profileReader()): Route {
  return {
    path: '/api/reel-production', auth: 'session',
    async handle(ctx, { req, res, url, session }) {
      if (session.account && session.account.role !== 'admin') return send(res, 403, { error: 'Admin access required.' });
      const floor = ctx.floors.get(url.searchParams.get('floor') ?? '');
      if (!floor || !fs.existsSync(path.join(floor.dir, 'studio.cmd')) || !fs.existsSync(path.join(floor.dir, 'ba.cmd'))) {
        return send(res, 400, { error: 'Select a local FactForge floor.' });
      }
      const slug = url.searchParams.get('reel') ?? '';
      try {
        const accounts = accountHomes();
        const shots = readReel(floor.dir, slug);
        if (req.method === 'GET') {
          const profiles = await listProfiles(accounts, read);
          return send(res, 200, { shots, profiles, accounts: profiles.filter(selectable).map(p => p.name) });
        }
        if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json' || req.headers['x-reel-action'] !== 'launch') {
          return send(res, 403, { error: 'Invalid launch request.' });
        }
        const { role, account, direction, model } = JSON.parse(await readBody(req, 8192));
        if (model !== undefined && (typeof model !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(model))) throw Error('Invalid Codex model.');
        const shot = shots.find(s => s.id === role);
        if ((!shot && role !== 'lead') || !accounts.has(account) || typeof direction !== 'string' || direction.length > 1500) {
          throw Error('Check the account, shot and direction.');
        }
        if (!floor.project.agentProviders.includes('codex')) throw Error('Install Codex on this floor.');
        const profile = await read(account, reelEnvironment(account, accounts).CODEX_HOME);
        if (!selectable(profile)) throw Error(profileLabel(profile) + '. Refresh and choose another profile.');
        const workers = floor.workers.list();
        if (workers.some(w => w.reel?.slug === slug && (role === 'lead' || w.reel.role === 'lead'))) {
          throw Error('Send the current reel workers home before switching production stages.');
        }
        if (workers.some(w => w.reel?.slug === slug && w.reel.role === role)) throw Error('Open the existing worker for this assignment.');
        if (role === 'lead' && shots.some(s => !s.saved)) throw Error('Save every shot before assembly.');
        if (role === 'lead' && workers.some(w => w.reel?.role === 'lead')) throw Error('A reel editor already owns the render queue.');
        const blocked = ctx.machine.full() || ctx.ledger.hiringPaused;
        if (blocked) throw Error(blocked);
        const desk = nextFreeSeat(id => floor.workers.deskOccupied(id), floor.plan.wing);
        if (!desk) throw Error('No free desks.');
        const worker = floor.workers.spawn(desk.id, 'Reel Production', reelBrief(slug, role, shot?.frames ?? 0, direction),
          false, 'agent', 'codex', model, undefined, undefined, session.account?.id, [], undefined,
          undefined, undefined, undefined, undefined, undefined, { slug, role, account });
        if (typeof worker === 'string') throw Error(worker);
        return send(res, 200, { id: worker.id });
      } catch (error) {
        return send(res, 400, { error: error instanceof Error && !('code' in error) && !(error instanceof SyntaxError) ? error.message : 'Cannot read reel. Check its manifest.' });
      }
    },
  };
}

export const reelRoute = createReelRoute();
