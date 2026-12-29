import { codex } from '../src/server/providers/codex.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { createReelRoute, readReel } from '../src/server/reels/routes.js';
import { reelEnvironment } from '../src/server/reels/accounts.js';

test('pulley production isolates profiles and gates the editor', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'office-test-'));
  t.after(() => fs.rmSync(root, {recursive:true,force:true}));
  const dir = process.env.TEST_FACTFORGE_DIR || root;
  const folder = path.join(dir, 'reels', 'pulley-demo');
  if (dir === root) {
    fs.mkdirSync(path.join(folder, 'scenes'), {recursive:true});
    for (const name of ['ba.cmd','studio.cmd']) fs.writeFileSync(path.join(dir,name),'');
    fs.writeFileSync(path.join(folder,'reel.json'), JSON.stringify({id:'pulley-demo',shots:[{id:'S01',frames:180},{id:'S02',frames:180}]}));
  }
  const shots = readReel(dir,'pulley-demo');
  assert.deepEqual(shots.map(s=>s.frames),[180,180]);
  assert.throws(()=>readReel(dir,'../'));
  const original = process.env.CODEX_HOME;
  if (dir === root) process.env.CODEX_HOME = root;
  t.after(()=>{if(original === undefined) delete process.env.CODEX_HOME; else process.env.CODEX_HOME=original;});
  let exhausted = false;
  const reelRoute = dir === root ? createReelRoute(async name => ({
    name, state: exhausted ? 'empty' : 'ready', windows: [],
  })) : createReelRoute();
  const workers: any[] = [];
  const floor = {dir, project:{agentProviders:['codex']},plan:{wing:0},workers:{
    list:()=>workers,deskOccupied:(id:string)=>workers.some(w=>w.desk===id),
    spawn:(...args:any[])=>{
      assert.equal(args[3],false);
      assert.equal(args[5],'codex');
      const w={id:String(workers.length),desk:args[0],prompt:args[2],reel:args.at(-1)};
      workers.push(w);
      return w;
    },
  }};
  async function launch(role:string, account='default') {
    const req=Object.assign(Readable.from([Buffer.from(JSON.stringify({role,account,direction:'Silent'}))]),
      {method:'POST',headers:{'content-type':'application/json','x-reel-action':'launch'}});
    let answer:any;
    const res={writeHead(){},end(json:string){answer=JSON.parse(json);}};
    await reelRoute.handle({floors:new Map([['studio',floor]]),machine:{full:()=>false},ledger:{}} as any,
      {req,res,url:new URL('http://localhost/api/reel-production?floor=studio&reel=pulley-demo'),session:{}} as any);
    return answer;
  }
  assert.ok((await launch('S01','../')).error);
  if (dir===root) assert.match((await launch('lead')).error,/Save every/);
  if (dir === root) {
    exhausted = true;
    assert.match((await launch('S01')).error,/Limit reached/);
    exhausted = false;
    assert.equal(workers.length,0);
  }
  assert.equal((await launch('S01')).id,'0');
  assert.ok((await launch('S01')).error);
  assert.equal((await launch('S02',dir===root?'default':'second')).id,'1');
  assert.notEqual(workers[0].desk,workers[1].desk);
  for (const worker of workers) {
    const h = {info:worker,state:codex.createState!()} as any;
    const plan = codex.launch({h, args:[], setup:{hook:'fixture'}, resumeSessionId:'resume-id'} as any);
    const env:Record<string,string> = { CODEX_HOME:'wrong', Codex_Home:'wrong' };
    codex.usage!.locate!(h,dir,env);
    plan.finishEnv!(env);
    assert.equal(env.CODEX_HOME,reelEnvironment(worker.reel.account).CODEX_HOME);
    assert.equal(h.state.home,env.CODEX_HOME);
    assert.equal(env.Codex_Home,undefined);
    assert.ok(plan.args.includes('resume-id'));
  }
  assert.match(workers[1].prompt,/pulley-demo-s02/);
  if(dir!==root) assert.notEqual(reelEnvironment(workers[0].reel.account).CODEX_HOME,reelEnvironment(workers[1].reel.account).CODEX_HOME);
  assert.ok((await launch('lead')).error);
  workers.length=0;
  if(dir===root) for(const s of shots) fs.writeFileSync(path.join(folder,'scenes',s.id+'.blend'),'fixture');
  assert.equal((await launch('lead')).id,'0');
  assert.match(workers[0].prompt,/Baku Edit/);
  assert.ok((await launch('S01')).error);
});
