export interface ReelProfile {
  name: string;
  state: 'ready' | 'empty' | 'signed-out' | 'unavailable' | 'unknown';
  windows: { minutes: number; left: number; reset?: number }[];
}

export function selectable(p: ReelProfile) {
  return p.state === 'ready' || p.state === 'unknown';
}

export function profileLabel(p: ReelProfile) {
  const windows = p.windows.map(w => {
    const duration = w.minutes === 10080 ? 'week' : w.minutes % 60 === 0 ? w.minutes / 60 + 'h' : w.minutes + 'm';
    return duration + ' ' + w.left + '%';
  });
  const state = {
    'signed-out': 'Sign in required', unavailable: 'Cannot verify login',
    unknown: 'Signed in · quota unknown', ready: '', empty: 'Limit reached',
  }[p.state];
  return [p.name, state, ...windows].filter(Boolean).join(' · ');
}
