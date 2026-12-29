import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply, changedShots, start } from '../src/client/shared/reel-pilot/model.js';

test('a shot owner promotes one competing take and the other stays on its original base', () => {
  const first = apply(start(), { kind: 'submit', take: 'wide' }).state;
  const competing = apply(first, { kind: 'submit', take: 'close' }).state;
  assert.deepEqual(competing.proposals.map((proposal) => proposal.base), [1, 1]);
  assert.strictEqual(apply(competing, { kind: 'accept', actor: 'maya', proposal: 1 }).state, competing);

  const promoted = apply(competing, { kind: 'accept', actor: 'leo', proposal: 1 }).state;
  assert.deepEqual(promoted.approved, { S01: 1, S02: 2 });
  assert.deepEqual(changedShots(promoted), ['S02']);
  assert.strictEqual(apply(promoted, { kind: 'accept', actor: 'leo', proposal: 2 }).state, promoted);
  assert.deepEqual(promoted.proposals.map((proposal) => proposal.accepted), [2, undefined]);
  const resubmitted = apply(promoted, { kind: 'submit', take: 'close' }).state;
  assert.deepEqual(resubmitted.proposals.map((proposal) => proposal.base), [1, 1, 2]);
});

test('the editor updates the cut while its original shot revisions stay available', () => {
  const entry = apply(start(), { kind: 'submit', take: 'close' }).state;
  const promoted = apply(entry, { kind: 'accept', actor: 'leo', proposal: 1 }).state;
  assert.strictEqual(apply(promoted, { kind: 'update-cut', actor: 'leo' }).state, promoted);

  const updated = apply(promoted, { kind: 'update-cut', actor: 'maya' }).state;
  assert.deepEqual(changedShots(updated), []);
  assert.deepEqual(updated.cuts, [
    { revision: 1, shots: { S01: 1, S02: 1 } },
    { revision: 2, shots: { S01: 1, S02: 2 } },
  ]);
  assert.strictEqual(apply(updated, { kind: 'update-cut', actor: 'maya' }).state, updated);
});
