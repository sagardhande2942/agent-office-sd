import { listProfiles, profileReader } from './profiles.js';
import { selectable, profileLabel } from '../../shared/reel-profiles.js';
import fs from 'node:fs';
import path from 'node:path';
import { nextFreeSeat } from '../../shared/layout.js';
import type { Route } from '../http/router.js';
import { readBody, send } from '../http/util.js';
import { accountHomes, reelEnvironment } from './accounts.js';

import { readReel, reelBrief } from './brief.js';
import { startIdea, previewFile } from './production.js';
export { readReel, reelBrief } from './brief.js';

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
        if (req.method === 'GET' && url.searchParams.has('preview')) {
          const master = floor.workers.get(url.searchParams.get('preview')!);
          if (!master?.reel || master.reel.run?.stage !== 'review') return send(res, 404, { error: 'Preview unavailable.' });
          const file = previewFile(floor.dir, master.reel.slug);
          res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': fs.statSync(file).size,
            'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store' });
          const stream = fs.createReadStream(file);
          stream.on('error', () => res.destroy());
          res.on('close', () => stream.destroy());
          stream.pipe(res);
          return;
        }
        const accounts = accountHomes();
        if (req.method === 'POST' && req.headers['content-type'] === 'application/json' && req.headers['x-reel-action'] === 'new') {
          const { idea, model } = JSON.parse(await readBody(req, 8192));
          const master = await startIdea(ctx, floor, idea, model, session.account?.id, read);
          return send(res, 200, { id: master.id, slug: master.reel!.slug });
        }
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
