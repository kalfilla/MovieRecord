import test from 'node:test';
import assert from 'node:assert/strict';
import { registry } from '../prototypes/remote/server.mjs';
test('Pair once, isolate accounts, control playback, disconnect, revoke and expire', () => {
  let t = 0;
  const run = registry(() => t);
  const { token } = run({ action: 'start' });
  const poll = () => run({ action: 'poll', token });
  const link = { action: 'link', user: 'Alex', name: 'Sala', code: poll().code };
  const [{ id }] = run(link);
  assert.throws(() => run(link));
  assert.deepEqual(run({ action: 'list', user: 'Noa' }), []);
  assert.throws(() => run({ action: 'play', id, user: 'Noa' }));
  const send = (action) => run({ action, id, user: 'Alex' });
  for (const action of ['play', 'pause', 'stop']) {
    send(action);
    assert.equal(poll().command, action);
  }
  t += 6000;
  assert.throws(() => send('play'));
  send('remove');
  assert.throws(poll);
  const session = run({ action: 'start' });
  const { code } = run({ ...session, action: 'poll' });
  t += 300000;
  assert.throws(() => run({ ...link, code }));
});
