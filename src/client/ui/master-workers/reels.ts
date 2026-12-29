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
    status.textContent = 'Loading…';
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
      status.textContent = role ? 'Started ' + role + '. Refresh to check progress.' : 'Select a Codex profile for each desk. Saved scenes may be revised.';
      for (const shot of [...shots, { id: 'lead', frames: 0, saved: false }]) {
        const worker = [...store.workers.values()].find(w => w.reel?.slug === reel && w.reel.role === shot.id);
        const select = h('select', { 'aria-label': shot.id + ' account' },
          ...data.accounts.map((name: string) => h('option', { value: name }, name))) as HTMLSelectElement;
        const key = reel + '/' + shot.id;
        select.value = worker?.reel?.account ?? choices.get(key) ?? data.accounts[0];
        select.disabled = !!worker;
        select.onchange = () => choices.set(key, select.value);
        const lead = shot.id === 'lead';
        rows.append(h('div.team-buttons', {},
          h('strong', {}, lead ? 'Master · review & assemble' : shot.id + ' · ' + shot.frames + ' frames' + (shot.saved ? ' · saved' : '')),
          select, worker ? h('button.btn', { onclick: () => open(worker.id) }, 'Open worker') :
          h('button.btn.primary', { disabled: lead && shots.some(s => !s.saved), onclick: () => load(shot.id, select.value) },
            lead ? 'Start editor' : shot.saved ? 'Revise shot' : 'Start shot')));
      }
    } catch (err) { status.textContent = err instanceof Error ? err.message : 'Could not load reel.'; }
    finally { busy = false; }
  }
  slug.oninput = () => { rows.replaceChildren(); status.textContent = ''; };
  return h('div.body.team-mode', {}, h('h3', {}, 'Reel Production'),
    h('p', {}, 'Load an existing FactForge reel. Start shots in parallel, then send shot workers home and refresh before assembly.'),
    h('div.team-buttons', {}, slug, h('button.btn', { onclick: () => load() }, 'Load / refresh')),
    model, direction, status, rows);
}
