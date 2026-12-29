import fs from 'node:fs';
import path from 'node:path';

export function readReel(dir: string, slug: string) {
  if (!/^[a-z][a-z0-9-]{0,47}$/.test(slug)) throw Error('Choose a valid reel slug.');
  const folder = path.join(dir, 'reels', slug);
  for (const item of [path.dirname(folder), folder, path.join(folder, 'reel.json')]) {
    if (!fs.existsSync(item) || fs.lstatSync(item).isSymbolicLink()) throw Error('Missing reel or linked directory.');
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(folder, 'reel.json'), 'utf8'));
  if (manifest.id !== slug || !Array.isArray(manifest.shots) || !manifest.shots.length) throw Error('Invalid reel manifest.');
  const seen = new Set<string>();
  return manifest.shots.map(({ id, frames }: { id: string; frames: number }) => {
    if (typeof id !== 'string' || !/^S[0-9]{2,4}$/.test(id) || seen.has(id) || !Number.isSafeInteger(frames) || frames < 1) {
      throw Error('Invalid or duplicate shot.');
    }
    seen.add(id);
    const scene = path.join(folder, 'scenes', id + '.blend');
    return { id, frames, saved: !!fs.statSync(scene, { throwIfNoEntry: false })?.isFile() && fs.statSync(scene).size > 0 };
  }) as { id: string; frames: number; saved: boolean }[];
}

export function reelBrief(slug: string, role: string, frames: number, direction: string) {
  const shared = [
    'FactForge reel ' + slug + '. Work from the local floor. Read AGENTS.md, the pinned production guide, and the reel script, storyboard, reel.json and STATUS.md.',
    'Follow the studio workflow. Use only Baku for Blender and Baku Edit for assembly. No git operations, publishing, approval or cleanup.',
    'Direction: ' + direction,
  ];
  if (role === 'lead') {
    shared.push('Review each saved scene against the brief and shot timings. Check vertical previews, request fixes if needed, then serialize GPU rendering and assemble the selected takes in Baku Edit.',
      'Save a playable MP4 preview under drafts in a new revision folder. Verify duration and framing and update STATUS.md with the cut path and blockers. Stop for human review.');
  } else {
    shared.push('Own only ' + role + ' (' + frames + ' frames), shots/' + role + '.js and scenes/' + role + '.blend in this reel.',
      'Inspect session ' + slug + '-' + role.toLowerCase() + ' before work. Save the editable shot and report the handoff. Leave GPU rendering, STATUS.md and assembly to the lead.');
  }
  return shared.join('\n');
}
