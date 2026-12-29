import path from 'node:path';
import { serveFile } from '../static.js';
import type { Route } from '../router.js';

// The pilot runs on demo data in the browser and makes no requests for office state.
export const reelPilotRoute = {
  path: '/reel-pilot.html',
  auth: 'public',
  handle: (ctx, { res }) => serveFile(res, path.join(ctx.publicDir, 'reel-pilot.html'), false),
} satisfies Route;
