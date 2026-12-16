import test from 'node:test';
import assert from 'node:assert/strict';

function plan(queue, runners, slots) {
  const free = runners.map((r) => ({ ...r }));
  const assigned = [],
    waiting = [];
  for (const job of queue) {
    const runner = free.find(
      (r) => r.free > 0 && r.roots.includes(job.root) && r.actions.includes(job.action),
    );
    if (!runner || assigned.length >= slots) {
      waiting.push(job.id);
      continue;
    }
    runner.free--;
    assigned.push([job.id, runner.name]);
  }
  return { assigned, waiting };
}
const jobs = Array.from({ length: 6 }, (_, id) => ({ id, action: 'scan', root: 'demo' }));
const runner = { name: 'a', free: 2, roots: ['demo'], actions: ['scan'] };
test('shared ceiling across runners', () => {
  const p = plan(jobs, [runner, { ...runner, name: 'b' }], 2);
  assert.equal(p.assigned.length, 2);
  assert.deepEqual(p.waiting, [2, 3, 4, 5]);
});
test('incompatible roots and unavailable actions remain waiting', () => {
  const p = plan(
    [{ ...jobs[0], root: 'offline' }, { ...jobs[1], action: 'rename' }, jobs[2]],
    [runner],
    2,
  );
  assert.deepEqual(p.waiting, [0, 1]);
  assert.deepEqual(p.assigned, [[2, 'a']]);
});
function search(ids, scope, globalRead, assigned) {
  if (scope === 'GLOBAL' && globalRead) return ids;
  return scope === 'ASSIGNED' ? ids.filter((id) => assigned.includes(id)) : [];
}
test('search scope is independent of library navigation', () => {
  const ids = ['a', 'b'];
  assert.deepEqual(search(ids, 'NONE', true, ids), []);
  assert.deepEqual(search(ids, 'ASSIGNED', false, ['b']), ['b']);
  assert.deepEqual(search(ids, 'GLOBAL', false, ids), []);
  assert.deepEqual(search(ids, 'GLOBAL', true, []), ids);
});
