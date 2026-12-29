import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { advance, startIdea, rankProfiles } from '../src/server/reels/production.js';
import { summarize } from '../src/server/reels/profiles.js';

const quota = (name:string, usedPercent:number) => summarize(name,{primary:{windowDurationMins:300,usedPercent}});
test('automatic assignment uses confirmed quota, load and headroom',()=>{
  const pool = [quota('empty',100),summarize('unknown'),quota('low',96),quota('high',5)];
  assert.deepEqual(rankProfiles(pool,[]).map(p=>p.name),['high','low']);
  assert.deepEqual(rankProfiles(pool,[{status:'working',reel:{account:'high'}} as any]).map(p=>p.name),['low','high']);
});

test('idea to review with persisted handoffs, resource gates and a single assembly prompt',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'reel-flow-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const original=process.env.CODEX_HOME;
  process.env.CODEX_HOME=dir;
  t.after(()=>{if (original===undefined) delete process.env.CODEX_HOME; else process.env.CODEX_HOME=original;});
  const workers:any[]=[];
  const prompts:string[]=[];
  const floor:any={dir,id:'studio',project:{agentProviders:['codex']},plan:{wing:0},workers:{
    list:()=>workers,get:(id:string)=>workers.find(w=>w.id===id),ownerOf:()=> 'owner',
    deskOccupied:(id:string)=>workers.some(w=>w.deskId===id),
    spawn:(...args:any[])=>{
      assert.equal(args[3],false);
      assert.equal(args[5],'codex');
      assert.equal(args[9],'owner');
      const info={id:'w'+workers.length,deskId:args[0],prompt:args[2],name:'worker',model:args[6],reel:args.at(-1),status:'working'};
      workers.push(info);
      return info;
    },
    prompt:(id:string,text:string)=>{assert.equal(id,'w0');prompts.push(text);workers[0].status='working';delete workers[0].completion;},
    updateReel:(id:string,run:any)=>{workers.find(w=>w.id===id).reel.run=JSON.parse(JSON.stringify(run));},
  }};
  const ctx:any={floors:new Map([[floor.id,floor]]),machine:{full:()=>undefined,room:()=>3-workers.length},ledger:{}};
  const read=async (name:string)=>quota(name,name==='default'?20:100);
  const start=(idea:string)=>startIdea(ctx,floor,idea,'gpt-6.1-terra','owner',read);
  await assert.rejects(start('  '),/idea/);
  await assert.rejects(startIdea(ctx,floor,'gravity',undefined,'owner',async n=>summarize(n)),/quota/);
  const master:any=await start('Why is a moving pulley easier?');
  assert.match(master.prompt,/studio.cmd new why-is-a-moving-pulley-easier-/);
  await assert.rejects(start('duplicate'),/already active/);
  const tick=()=>advance(ctx,floor,master,read);
  const done=(w:any)=>{w.status='done';w.completion={revision:0,status:'ready',checks:[{status:'passed'}]};};
  const folder=path.join(dir,'reels',master.reel.slug);
  const save=(f:string,data='fixture')=>{fs.mkdirSync(path.dirname(path.join(folder,f)),{recursive:true});fs.writeFileSync(path.join(folder,f),data);};
  for(const f of ['script.md','storyboard.md','STATUS.md'])save(f);
  const manifest=(frames:number)=>save('reel.json',JSON.stringify({id:master.reel.slug,shots:[{id:'S01',frames},{id:'S02',frames:180}]}));
  manifest(180);
  await tick();
  assert.equal(workers.length,1);
  done(master);
  ctx.ledger.hiringPaused='paused';
  await tick();
  assert.equal(master.reel.run.issue,'paused');
  ctx.ledger.hiringPaused=undefined;
  await tick();await tick();
  assert.deepEqual(workers.map(w=>w.reel.role),['lead','S01','S02']);
  assert.equal(new Set(workers.map(w=>w.deskId)).size,3);
  assert.match(workers[2].prompt,/180 frames/);
  done(workers[1]);done(workers[2]);
  await tick();
  assert.match(master.reel.run.issue,/S01.blend/);
  save('scenes/S01.blend');save('scenes/S02.blend');
  workers[2].completion.status='needs-attention';
  await tick();
  assert.equal(prompts.length,0);
  done(workers[2]);
  manifest(120);
  await tick();
  assert.match(master.reel.run.issue,/changed/);
  manifest(180);
  await tick();await tick();
  assert.equal(prompts.length,1);
  assert.match(prompts[0],/Baku Edit/);
  assert.equal(master.reel.run.stage,'assembly');
  done(master);
  await tick();
  assert.match(master.reel.run.issue,/preview.mp4/);
  save('drafts/office-preview/preview.mp4');
  await tick();
  assert.match(master.reel.run.issue,/MP4/);
  save('drafts/office-preview/preview.mp4','0000ftypisom');
  await tick();await tick();
  assert.equal(master.reel.run.stage,'review');
  assert.equal(master.reel.run.issue,undefined);
  assert.equal(prompts.length,1);
});
