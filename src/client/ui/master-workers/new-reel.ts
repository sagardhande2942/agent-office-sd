import { store } from '../../state';
import { h } from '../dom';

export function newReel(open: (id:string) => void, existing: HTMLElement) {
  const idea = h('textarea', {rows:4, maxlength:1500, 'aria-label':'Reel idea',
    placeholder:'Explain why a moving pulley feels lighter in 12 seconds.'});
  const model = h('input', {'aria-label':'Automatic reel model', placeholder:'Office default model', value:'gpt-6.1-terra'});
  const notice = h('p.muted',{role:'status'});
  const activity = h('div.team-mode');
  const start = h('button.btn.primary',{type:'button'},'Start production');
  const toggle = h('button.btn.primary',{type:'button'},'New Reel');
  const form = h('div.team-mode',{},h('label',{},'What should the reel show?',idea),
    h('p.muted',{},'One master plans the reel, assigns 2–9 shots to Codex profiles with remaining quota, then assembles a draft for your review. Accounts may be shared. Default length is 12 seconds.'),
    h('details',{},h('summary',{},'Model settings'),h('label',{},'Codex model for this team',model)),
    h('div.team-buttons',{},start),notice);
  form.style.display = 'none';
  function show(fresh:boolean) {
    existing.style.display = fresh ? 'none' : '';
    form.style.display = fresh ? '' : 'none';
    toggle.textContent = fresh ? 'Existing reel' : 'New Reel';
    if (fresh) idea.focus();
  }
  toggle.onclick = () => show(form.style.display === 'none');
  let busy = false;
  function render() {
    const workers = [...store.workers.values()];
    const masters = workers.filter(w => w.reel?.run).reverse();
    start.disabled = busy || masters.some(w => w.reel!.run!.stage !== 'review');
    activity.replaceChildren();
    for (const master of masters) {
      const { slug, run, account } = master.reel!;
      if (!run) continue;
      const stage = {planning:'Planning',shots:'Producing shots',assembly:'Review & assembly',review:'Ready for your review'}[run.stage];
      const card = h('section.team-card.team-mode',{style:'overflow-wrap:anywhere'},h('strong',{},slug),h('p',{},stage),
        h('button.btn',{onclick:()=>open(master.id)},'Master · ' + account + ' · ' + master.status));
      const desks = h('div.team-buttons');
      for (const s of run.shots) {
        const worker = s.workerId && store.workers.get(s.workerId);
        if (worker) desks.append(h('button.btn',{onclick:()=>open(worker.id)},s.id + ' · ' + worker.reel?.account + ' · ' + worker.status));
      }
      card.append(desks);
      if (run.issue) card.append(h('p.error',{},run.issue));
      if (run.stage === 'review') {
        const href = '/api/reel-production?' + new URLSearchParams({floor:store.floor ?? '',preview:master.id});
        card.append(h('a.btn.primary',{href,target:'_blank',rel:'noopener'},'Watch preview'),
          h('small',{},'reels/' + slug + '/drafts/office-preview/preview.mp4'));
      }
      activity.append(card);
    }
  }
  start.onclick = async () => {
    if (busy) return;
    const text = idea.value.trim();
    if (!text) { notice.textContent = 'Enter an idea first.'; idea.focus(); return; }
    const floor = store.floor;
    if (!floor) { notice.textContent = 'Choose a FactForge floor first.'; return; }
    busy = true;
    idea.disabled = true;
    render();
    notice.textContent = 'Checking available desks and Codex limits…';
    try {
      const res = await fetch('/api/reel-production?' + new URLSearchParams({floor}),{
        method:'POST',headers:{'Content-Type':'application/json','X-Reel-Action':'new'},
        body:JSON.stringify({idea:text,model:model.value.trim() || undefined}),
      });
      const result = await res.json();
      if (!res.ok) throw Error(result.error);
      notice.textContent = 'Started ' + result.slug + '. You can close this window and return to check progress.';
      idea.value = '';
    } catch (e) { notice.textContent = e instanceof Error ? e.message : 'Unable to start a reel.'; }
    finally { busy = false; idea.disabled = false; render(); }
  };
  render();
  return { toggle, form, activity, render };
}
