export const shotIds = ['S01', 'S02'] as const;
export type ShotId = typeof shotIds[number];
type Agent = 'maya' | 'leo';
type Take = 'wide' | 'close';
type Revisions = Record<ShotId, number>;

export const agents = { maya: 'Maya', leo: 'Leo' };
export const shots = {
  S01: { name: 'Arrival', owner: 'maya', duration: '3 s' },
  S02: { name: 'The reveal', owner: 'leo', duration: '4 s' },
} as const;
export const takes = {
  wide: { shot: 'S02', author: 'maya', title: 'Hold the wide shot' },
  close: { shot: 'S02', author: 'leo', title: 'Cut in closer' },
} as const satisfies Record<Take, { shot: ShotId; author: Agent; title: string }>;

interface Proposal {
  id: number;
  take: Take;
  base: number;
  accepted?: number;
}

export interface Cut {
  revision: number;
  shots: Revisions;
}

export interface Pilot {
  approved: Revisions;
  proposals: Proposal[];
  cuts: Cut[];
  log: string[];
}

export type Action =
  | { kind: 'submit'; take: Take }
  | { kind: 'accept'; proposal: number; actor: Agent }
  | { kind: 'update-cut'; actor: Agent };

export const editor: Agent = 'maya';

export function start(): Pilot {
  return {
    approved: { S01: 1, S02: 1 },
    proposals: [],
    cuts: [{ revision: 1, shots: { S01: 1, S02: 1 } }],
    log: ['Maya assembled cut v1 from S01 v1 and S02 v1.'],
  };
}

export function changedShots(state: Pilot, cut = state.cuts[state.cuts.length - 1]): ShotId[] {
  return shotIds.filter((shot) => cut.shots[shot] !== state.approved[shot]);
}

export function apply(state: Pilot, action: Action): { state: Pilot; message: string } {
  const retain = (message: string) => ({ state, message });
  const save = (patch: Partial<Pilot>, message: string) => ({
    state: { ...state, ...patch, log: [message, ...state.log] },
    message,
  });

  switch (action.kind) {
    case 'submit': {
      const take = takes[action.take];
      const base = state.approved[take.shot];
      if (state.proposals.some((p) => p.take === action.take && p.base === base)) {
        return retain('This agent already submitted this take from the current shot revision.');
      }
      return save({
        proposals: [...state.proposals, { id: state.proposals.length + 1, take: action.take, base }],
      }, `${agents[take.author]} submitted “${take.title}” from ${take.shot} v${base}.`);
    }
    case 'accept': {
      const proposal = state.proposals.find((p) => p.id === action.proposal);
      if (!proposal || proposal.accepted) return retain('Choose a pending take.');
      const { shot, title } = takes[proposal.take];
      if (action.actor !== shots[shot].owner) return retain(`Only ${agents[shots[shot].owner]} owns ${shot} and can promote a take.`);
      if (proposal.base !== state.approved[shot]) {
        return retain(`This take started from ${shot} v${proposal.base}. Submit a new take from v${state.approved[shot]} before promoting it.`);
      }
      const accepted = proposal.base + 1;
      return save({
        approved: { ...state.approved, [shot]: accepted },
        proposals: state.proposals.map((p) => p.id === proposal.id ? { ...p, accepted } : p),
      }, `${agents[action.actor]} promoted “${title}” to ${shot} v${accepted}. The main cut needs an update.`);
    }
    case 'update-cut': {
      if (action.actor !== editor) return retain(`Only ${agents[editor]} owns the main cut.`);
      const changed = changedShots(state);
      if (!changed.length) return retain('The main cut already uses every approved shot revision.');
      const revision = state.cuts[state.cuts.length - 1].revision + 1;
      return save({
        cuts: [...state.cuts, { revision, shots: { ...state.approved } }],
      }, `${agents[editor]} saved cut v${revision} with ${changed.map((shot) => `${shot} v${state.approved[shot]}`).join(', ')}.`);
    }
  }
}
