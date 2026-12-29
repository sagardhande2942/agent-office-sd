import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { SEATS, deskBuilt, nextFreeSeat } from '../../shared/layout.js';
import type { WorkerInfo } from '../../shared/protocol.js';
import type { ReelProfile } from '../../shared/reel-profiles.js';
import type { Floor } from '../floor.js';
import type { Ctx } from '../office/context.js';
import { accountHomes, reelEnvironment } from './accounts.js';
import { listProfiles, profileReader } from './profiles.js';
import { readReel, reelBrief } from './brief.js';

type Assignment = NonNullable<WorkerInfo['reel']>;
type Run = NonNullable<Assignment['run']>;
type Reader = ReturnType<typeof profileReader>;
const checklist = 'Before ending this turn, review durable knowledge and call knowledge_review_done with changed paths or an explicit none_reason. Read worker_completion and use submit_worker_completion for the current revision with verified checks, changed files and prNote "Local reel". Report any blocker as a failed check. Do not hire agents, use Git, publish, approve or clean up.';
const preview = 'drafts/office-preview/preview.mp4';

export function rankProfiles(profiles: ReelProfile[], workers: WorkerInfo[]) {
  const load = (p: ReelProfile) => workers.filter(w => w.reel?.account === p.name && w.status !== 'done').length;
  const quota = (p: ReelProfile) => Math.min(...p.windows.map(w => w.left));
  return profiles.filter(p => p.state === 'ready' && p.windows.length && quota(p) > 0)
    .sort((a,b) => load(a) - load(b) || quota(b) - quota(a));
}

function room(ctx: Ctx, floor: Floor) {
  const pause = ctx.ledger.hiringPaused || ctx.machine.full();
  if (pause) throw Error(pause);
  return Math.min(ctx.machine.room(), SEATS.filter(s => deskBuilt(s, floor.plan.wing) && !floor.workers.deskOccupied(s.id)).length);
}

function hire(ctx: Ctx, floor: Floor, job: Assignment, prompt: string, model?: string, owner?: string) {
  if (room(ctx,floor) < 1) throw Error('Waiting for a free desk.');
  const seat = nextFreeSeat(id => floor.workers.deskOccupied(id), floor.plan.wing);
  if (!seat) throw Error('Waiting for a free desk.');
  reelEnvironment(job.account);
  const worker = floor.workers.spawn(seat.id, 'Reel Production', prompt + '\n' + checklist,
    false, 'agent', 'codex', model, undefined, undefined, owner, [], undefined,
    undefined, undefined, undefined, undefined, undefined, job);
  if (typeof worker === 'string') throw Error(worker);
  return worker;
}

export async function startIdea(ctx: Ctx, floor: Floor, idea: string, model: string | undefined, owner: string | undefined, read: Reader) {
  if (typeof idea !== 'string' || !idea.trim() || idea.length > 1500) throw Error('Enter a reel idea up to 1500 characters.');
  if (model !== undefined && (typeof model !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(model))) throw Error('Invalid Codex model.');
  if (!floor.project.agentProviders.includes('codex')) throw Error('Install Codex on this floor.');
  const profiles = await listProfiles(accountHomes(),read);
  if (ctx.floors.get(floor.id) !== floor) throw Error('Floor changed. Reopen Reel Production.');
  const workers = floor.workers.list();
  if (workers.some(w => w.reel?.role === 'lead' && w.reel.run?.stage !== 'review')) throw Error('A master is already active on this floor.');
  const pool = rankProfiles(profiles,workers);
  if (!pool.length) throw Error('No signed-in Codex profile with confirmed quota. Check login and limits.');
  const limit = Math.min(9, room(ctx,floor) - 1, Math.max(2,pool.length));
  if (limit < 2) throw Error('Free three desks for one master and at least two shot workers.');
  const raw = idea.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^[^a-z]+/,'').slice(0,35).replace(/-[^-]*$/,'');
  const slug = (raw || 'reel') + '-' + randomBytes(4).toString('hex');
  const base = path.join(floor.dir,'reels');
  if (fs.lstatSync(base,{throwIfNoEntry:false})?.isSymbolicLink() || fs.existsSync(path.join(base,slug))) throw Error('Cannot create a new reel here.');
  const prompt = [
    'You are the FactForge reel master. This turn is planning only. Read AGENTS.md, studio/README.md, the pinned production guide and Baku instructions. Search existing assets, motion, code and knowledge first.',
    'Run .\\studio.cmd new ' + slug + ' from the floor root. Never replace an existing reel. In reels/' + slug + ' write script.md, storyboard.md and STATUS.md with sources and a consistent visual direction.',
    'Plan 2 to ' + limit + ' independent shots, IDs S01 onward, in reel.json at 30 fps. Default to 12 seconds, silent vertical 9:16 unless the idea specifies otherwise. Preserve pinned inputs. Prepare shots/<ID>.js for each and reserve ' + slug + '-s01 etc. Pin inputs and validate.',
    'End this turn after planning. Office will dispatch one worker per shot and prompt you again for assembly. Do not render or wait here.',
    'Creative brief: ' + idea.trim(),
  ].join('\n');
  return hire(ctx,floor,{slug, role:'lead', account:pool[0].name, run:{stage:'planning',limit,shots:[]}},prompt,model,owner);
}

function requireFile(dir: string, slug: string, relative: string) {
  let current = dir;
  for (const part of ['reels',slug,...relative.split('/')]) {
    current = path.join(current,part);
    const stat = fs.lstatSync(current,{throwIfNoEntry:false});
    if (!stat || stat.isSymbolicLink()) throw Error('Missing or linked ' + relative);
  }
  const stat = fs.statSync(current);
  if (!stat.isFile() || !stat.size) throw Error('Expected a saved ' + relative);
  return current;
}

export function previewFile(dir: string, slug: string) {
  if (!/^[a-z][a-z0-9-]{0,47}$/.test(slug)) throw Error('Invalid reel slug.');
  const file = requireFile(dir, slug, preview);
  const fd = fs.openSync(file, 'r');
  try {
    const header = Buffer.alloc(12);
    if (fs.readSync(fd,header,0,12,0) !== 12 || header.toString('ascii',4,8) !== 'ftyp') throw Error('Expected an MP4 preview.');
  } finally { fs.closeSync(fd); }
  return file;
}

function ready(w: WorkerInfo) {
  if (['offline','exited','needs_input'].includes(w.status)) throw Error(w.name + ' · ' + w.status + '. Open the desk to continue.');
  if (w.status !== 'done') return false;
  const report = w.completion;
  if (!report || report.revision !== (w.completionRevision ?? 0) || report.status !== 'ready' ||
      !report.checks.some(c => c.status === 'passed')) throw Error(w.name + ' needs a successful completion checklist.');
  return true;
}

export async function advance(ctx: Ctx, floor: Floor, master: WorkerInfo, read: Reader, stopped = () => false) {
  const job = master.reel;
  if (!job?.run || job.run.stage === 'review' || job.role !== 'lead') return;
  const run: Run = structuredClone(job.run);
  const slug = job.slug;
  const live = () => !stopped() && ctx.floors.get(floor.id) === floor && floor.workers.get(master.id) === master;
  const save = () => {
    if (live() && JSON.stringify(job.run) !== JSON.stringify(run)) floor.workers.updateReel(master.id, structuredClone(run));
  };
  delete run.issue;
  try {
    if (!live() || !ready(master)) return;
    const shots = readReel(floor.dir,slug);
    if (run.stage === 'planning') {
      if (shots.length < 2 || shots.length > run.limit || shots.some(s => s.saved)) throw Error('Master must plan 2–' + run.limit + ' new shots before dispatch.');
      for (const file of ['script.md','storyboard.md','STATUS.md']) requireFile(floor.dir,slug,file);
      run.shots = shots.map(({id,frames}) => ({id,frames}));
      run.stage = 'shots';
      save();
    }
    if (shots.length !== run.shots.length || shots.some((s,i) => s.id !== run.shots[i].id || s.frames !== run.shots[i].frames)) throw Error('Shot plan changed after dispatch. Restore the original timings.');
    if (run.stage === 'assembly') {
      previewFile(floor.dir,slug);
      run.stage = 'review';
      return;
    }
    const pending = run.shots.filter(s => !s.workerId);
    if (pending.length) {
      if (room(ctx,floor) < pending.length) throw Error('Waiting for ' + pending.length + ' free shot desks.');
      const profiles = await listProfiles(accountHomes(),read);
      if (!live() || !ready(master)) return;
      if (room(ctx,floor) < pending.length) throw Error('Waiting for free shot desks.');
      const workers = floor.workers.list();
      const pool = rankProfiles(profiles,workers);
      if (!pool.length) throw Error('Waiting for a Codex profile with confirmed quota.');
      for (const [i,s] of pending.entries()) {
        const existing = workers.find(w => w.reel?.slug === slug && w.reel.role === s.id);
        if (existing && existing.reel?.masterId !== master.id) throw Error(s.id + ' already has an owner.');
        const account = pool[i % pool.length].name;
        const w = existing ?? hire(ctx,floor,{slug,role:s.id,account,masterId:master.id},
          reelBrief(slug,s.id,s.frames,'Follow the master storyboard and your reserved Baku session. Inspect a vertical preview. Save only your shot.'),
          master.model,floor.workers.ownerOf(master.id));
        s.workerId = w.id;
        save();
      }
    }
    let waiting = false;
    for (const s of run.shots) {
      const worker = floor.workers.get(s.workerId!);
      if (!worker || worker.reel?.masterId !== master.id || worker.reel.role !== s.id) throw Error('Stopped: missing assigned worker for ' + s.id + '.');
      if (!ready(worker)) waiting = true;
      else requireFile(floor.dir,slug,'scenes/' + s.id + '.blend');
    }
    if (waiting) return;
    if (ctx.ledger.hiringPaused) throw Error(ctx.ledger.hiringPaused);
    const message = reelBrief(slug,'lead',0,'All shot workers finished. Check their saved work, correct issues, validate inputs and assemble the storyboard. Use drafts/office-preview as your new revision folder. Deliver exactly ' + preview + ' inside this reel. Record the path in STATUS.md. Verify playback, frame count and duration.') + '\n' + checklist;
    const error = floor.workers.prompt(master.id,message,'Reel Production');
    if (error) throw Error(error);
    run.stage = 'assembly';
  } catch (error) {
    run.issue = error instanceof Error && !('code' in error) && !(error instanceof SyntaxError) ? error.message : 'Check the reel files and manifest.';
  } finally { save(); }
}

export function startReelClock(ctx: Ctx) {
  const read = profileReader();
  const busy = new Set<string>();
  let stopped = false;
  const timer = setInterval(() => {
    for (const floor of ctx.floors.values()) for (const master of floor.workers.list()) {
      if (!master.reel?.run || master.reel.run.stage === 'review' || busy.has(master.id)) continue;
      busy.add(master.id);
      void advance(ctx,floor,master,read,() => stopped).catch(() => console.warn('Unable to save reel progress.')).finally(() => busy.delete(master.id));
    }
  },3000);
  timer.unref();
  return () => { stopped = true; clearInterval(timer); };
}
