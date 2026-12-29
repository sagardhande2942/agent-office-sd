import { newReel } from './new-reel';
import { profileLabel, selectable, type ReelProfile } from '../../../shared/reel-profiles';
import { store } from '../../state';
import { h } from '../dom';

type Shot = { id: string; frames: number; saved: boolean };
export function reelPanel(open: (id: string) => void) {
  const slug = h('input', { placeholder: 'pulley-demo', 'aria-label': 'Reel slug' }) as HTMLInputElement;
  const model = h('input', { placeholder: 'Codex model (optional)', 'aria-label': 'Codex model' }) as HTMLInputElement;
  const direction = h('textarea', { rows: 2, maxlength: 1500, placeholder: 'Shared creative direction' }) as HTMLTextAreaElement;
  const status = h('p.muted', { role: 'status' });
  const rows = h('div.team-mode');
  const choices = new Map<string, string>();
  let busy = false;
  async function load(role?: string, account?: string) {
    if (busy) return;
    busy = true;
    const reel = slug.value.trim();
    const url = '/api/reel-production?' + new URLSearchParams({ floor: store.floor ?? '', reel });
    rows.replaceChildren();
    status.textContent = 'Checking Codex sign-ins and limits…';
    try {
      if (role) {
        const result = await fetch(url, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Reel-Action': 'launch' },
          body: JSON.stringify({ role, account, model: model.value.trim() || undefined, direction: direction.value }),
        });
        if (!result.ok) throw Error((await result.json()).error);
      }
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      if (slug.value.trim() !== reel) return;
      const shots: Shot[] = data.shots;
      const profiles: ReelProfile[] = data.profiles;
      const ready = profiles.filter(p => p.state === 'ready');
      const preferred = ready[0];
      const available = profiles.some(selectable);
      status.textContent = (role ? 'Started ' + role + '. ' : '') + ready.length + ' of ' + profiles.length +
        ' profiles with confirmed quota. Percentages show remaining usage. Checks cached for 30 seconds.';
      for (const p of profiles) {
        const resets = p.windows.filter(w => w.reset && w.left <= 10).map(w => new Date(w.reset! * 1000).toLocaleString());
        if (resets.length) rows.append(h('small', {}, p.name + ' · Low or exhausted quota · Resets ' + resets.join(', ')));
      }
      if (!available) rows.append(h('p.error', {}, 'No available profile. Sign in with Codex or wait for a reset, then refresh.'));
      for (const shot of [...shots, { id: 'lead', frames: 0, saved: false }]) {
        const worker = [...store.workers.values()].find(w => w.reel?.slug === reel && w.reel.role === shot.id);
        const select = h('select', { 'aria-label': shot.id + ' account' },
          ...profiles.map(p => h('option', { value: p.name, disabled: !selectable(p) }, profileLabel(p)))) as HTMLSelectElement;
        const key = reel + '/' + shot.id;
        const chosen = worker?.reel?.account ?? choices.get(key) ?? preferred?.name;
        if (chosen && !profiles.some(p => p.name === chosen)) {
          select.append(h('option', { value: chosen, disabled: true }, chosen + ' · Missing'));
        }
        if (chosen) select.value = chosen;
        else {
          select.prepend(h('option', { value: '', disabled: true }, 'Choose a profile'));
          select.value = '';
        }
        select.disabled = !!worker || !available;
        const lead = shot.id === 'lead';
        const start = h('button.btn.primary', { onclick: () => load(shot.id, select.value) },
          lead ? 'Start editor' : shot.saved ? 'Revise shot' : 'Start shot') as HTMLButtonElement;
        const update = () => {
          start.disabled = !profiles.some(p => p.name === select.value && selectable(p)) || (lead && shots.some(s => !s.saved));
        };
        update();
        select.onchange = () => { choices.set(key, select.value); update(); };
        rows.append(h('div.team-buttons', {},
          h('strong', {}, lead ? 'Master · review & assemble' : shot.id + ' · ' + shot.frames + ' frames' + (shot.saved ? ' · saved' : '')),
          select, worker ? h('button.btn', { onclick: () => open(worker.id) }, 'Open worker') : start));
      }
    } catch (err) { status.textContent = err instanceof Error ? err.message : 'Could not load reel.'; }
    finally { busy = false; }
  }
  slug.oninput = () => { rows.replaceChildren(); status.textContent = ''; };
  const existing = h('div.team-mode', {},
    h('p', {}, 'Load an existing FactForge reel. Start shots in parallel, then send shot workers home and refresh before assembly.'),
    h('div.team-buttons', {}, slug, h('button.btn', { onclick: () => load() }, 'Load / refresh')),
    model, direction, status, rows);
  const fresh = newReel(open, existing);
  const panel = h('div.body.team-mode', {},
    h('div.team-buttons', {}, h('h3', {}, 'Reel Production'), fresh.toggle),
    fresh.form, fresh.activity, existing);
  return { panel, refresh: fresh.render };
}
