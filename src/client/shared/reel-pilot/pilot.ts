import './pilot.css';
import { agents, apply, changedShots, editor, shotIds, shots, start, takes, type Action, type Pilot } from './model.js';

const storageKey = 'agent-office-reel-pilot-v1';
const board = document.querySelector<HTMLDivElement>('#board')!;
const notice = document.querySelector<HTMLParagraphElement>('#notice')!;
let actor: keyof typeof agents = 'maya';
let state = load();

function load(): Pilot {
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved) return JSON.parse(saved) as Pilot;
  } catch { /* The pilot can also run with storage disabled. */ }
  return start();
}

function render() {
  const current = state.cuts[state.cuts.length - 1];
  const changed = changedShots(state);
  const availableTakes = Object.entries(takes).filter(([, take]) => take.author === actor);
  board.innerHTML = `
    <div class="work">
      <section class="panel" aria-labelledby="shots-heading">
        <h2 id="shots-heading">Shot board</h2>
        <div class="shots">${shotIds.map((id) => `
          <article class="shot">
            <div><p class="label">${id} · ${shots[id].duration}</p><h3>${shots[id].name}</h3></div>
            <div class="shot-version"><strong>v${state.approved[id]}</strong><span>${agents[shots[id].owner]} owns shot</span></div>
          </article>`).join('')}</div>
        <section class="takes" aria-labelledby="takes-heading">
          <h3 id="takes-heading">S02 competing takes</h3>
          <p>Submit a take as each agent before choosing which one to promote.</p>
          ${availableTakes.map(([id, take]) => {
            const base = state.approved[take.shot];
            const submitted = state.proposals.some((p) => p.take === id && p.base === base);
            return `<button type="button" data-submit="${id}" ${submitted ? 'disabled' : ''}>Submit “${take.title}” from v${base}</button>`;
          }).join('')}
          <ul class="proposals">${state.proposals.map((p) => {
            const take = takes[p.take];
            const stale = p.base !== state.approved[take.shot];
            return `<li>
              <div><strong>${take.title}</strong><small>${agents[take.author]} · based on v${p.base}</small></div>
              ${p.accepted ? `<span class="tag">Promoted to v${p.accepted}</span>`
                : `<span class="tag ${stale ? 'stale' : ''}">${stale ? 'Older base' : 'In review'}</span>
                   <button type="button" class="quiet" data-accept="${p.id}">Promote take</button>`}
            </li>`;
          }).join('')}</ul>
        </section>
      </section>
      <section class="panel" aria-labelledby="cut-heading">
        <div class="cut-header">
          <div><p class="label">${agents[editor]} owns cut</p><h2 id="cut-heading">Main cut v${current.revision}</h2></div>
          <span class="tag ${changed.length ? 'stale' : ''}">${changed.length ? 'Update needed' : 'Current'}</span>
        </div>
        <div class="timeline" aria-label="Shot revisions in the current cut">${shotIds.map((id) => `
          <div class="${changed.includes(id) ? 'outdated' : ''}">
            <strong>${id} v${current.shots[id]}</strong><small>${shots[id].name}</small>
            ${changed.includes(id) ? `<small>Approved v${state.approved[id]}</small>` : ''}
          </div>`).join('')}</div>
        <button type="button" data-update ${changed.length ? '' : 'disabled'}>Update main cut</button>
        <h3>Cut history</h3>
        <ol class="history">${[...state.cuts].reverse().map((cut) => `
          <li><strong>v${cut.revision}</strong><span>${shotIds.map((shot) => `${shot} v${cut.shots[shot]}`).join(' · ')}</span></li>`).join('')}</ol>
      </section>
    </div>
    <section class="panel activity" aria-labelledby="activity-heading">
      <h2 id="activity-heading">Activity</h2>
      <ol>${state.log.map((event) => `<li>${event}</li>`).join('')}</ol>
    </section>`;
}

function dispatch(action: Action) {
  const result = apply(state, action);
  if (result.state !== state) {
    const active = document.activeElement as HTMLElement | null;
    const anchor = active?.closest('[aria-labelledby]')?.getAttribute('aria-labelledby');
    state = result.state;
    try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Storage is optional. */ }
    render();
    if (anchor) {
      const heading = document.getElementById(anchor);
      heading?.setAttribute('tabindex', '-1');
      heading?.focus();
    }
  }
  notice.textContent = result.message;
}

document.querySelectorAll<HTMLInputElement>('input[name="actor"]').forEach((input) => {
  input.addEventListener('change', () => {
    actor = input.value === 'leo' ? 'leo' : 'maya';
    notice.textContent = '';
    render();
  });
});

board.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest('button');
  if (!button) return;
  const take = button.dataset.submit;
  if ((take === 'wide' || take === 'close') && takes[take].author === actor) dispatch({ kind: 'submit', take });
  if (button.dataset.accept) dispatch({ kind: 'accept', proposal: Number(button.dataset.accept), actor });
  if (button.hasAttribute('data-update')) dispatch({ kind: 'update-cut', actor });
});

document.querySelector('#reset')!.addEventListener('click', () => {
  try { sessionStorage.removeItem(storageKey); } catch { /* Storage is optional. */ }
  state = start();
  actor = 'maya';
  document.querySelector<HTMLInputElement>('input[value="maya"]')!.checked = true;
  notice.textContent = 'Pilot reset to cut v1.';
  render();
});

render();
