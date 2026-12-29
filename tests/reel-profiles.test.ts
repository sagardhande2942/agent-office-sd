import test from 'node:test';
import assert from 'node:assert/strict';
import { listProfiles, profileReader, summarize } from '../src/server/reels/profiles.js';
import { selectable, profileLabel } from '../src/shared/reel-profiles.js';

test('ten profiles keep their names, coalesce simultaneous reads and isolate failures', async () => {
  const homes = new Map(Array.from({length:10}, (_, i) => ['desk' + i, '/home/' + i] as const));
  let calls = 0;
  const read = profileReader(async (name, home) => {
    calls++;
    if (home === '/home/2') throw Error('offline');
    if (home === '/home/3') return {name, state:'signed-out', windows:[]};
    return summarize(name, {primary:{usedPercent: 12, windowDurationMins:300}});
  });
  const [profiles, second] = await Promise.all([listProfiles(homes,read),listProfiles(homes,read)]);
  assert.deepEqual(profiles, second);
  assert.equal(calls,10);
  assert.deepEqual(profiles.map(p=>p.name),[...homes.keys()]);
  assert.equal(profiles.filter(selectable).length,8);
  assert.equal(profiles[2].state,'unavailable');
  assert.equal(profiles[3].state,'signed-out');
});

test('show remaining limits and reject exhausted windows or spending limits', () => {
  const primary = {usedPercent:96, windowDurationMins:300, resetsAt:12345};
  const secondary = {usedPercent:15, windowDurationMins:10080};
  const profile = summarize('second',{primary,secondary});
  assert.equal(profileLabel(profile),'second · 5h 4% · week 85%');
  assert.equal(profile.windows[0].reset,12345);
  assert.equal(selectable(summarize('second',{primary,secondary:{...secondary,usedPercent:100}})),false);
  assert.equal(selectable(summarize('second',{primary,spendControlReached:true})),false);
  assert.equal(selectable(summarize('second',{rateLimitReachedType:'workspace'})),false);
  assert.equal(summarize('second').state,'unknown');
  assert.equal(summarize('second',{primary:{usedPercent:NaN}}).state,'unknown');
});
