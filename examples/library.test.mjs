import test from 'node:test';
import assert from 'node:assert/strict';
import { preview, publish, canRead, names } from './library.mjs';
const movie = { kind: 'film', id: 'a', system: 'demo', age: 4 };
const items = [
  movie,
  { ...movie, id: 'b', age: null },
  { ...movie, id: 'c', age: 12 },
  { kind: 'game', id: 'd', system: 'PEGI', age: 3, score: 90 },
];
const rule = { kind: 'film', system: 'demo', maxAge: 6 };
test('unknown age excluded, explicit inclusion survives refresh', () => {
  assert.deepEqual(preview(items, rule), ['a']);
  assert.deepEqual(preview(items, { ...rule, allow: ['b', 'd'] }), ['a', 'b']);
});
test('explicit exclusion wins', () =>
  assert.deepEqual(preview(items, { ...rule, allow: ['b'], deny: ['a', 'b'] }), []));
test('published membership is stable until changed', () => {
  const snapshot = publish(preview(items, rule));
  const next = preview([...items, { ...movie, id: 'new' }], rule);
  assert.equal(canRead([snapshot], 'new'), false);
  assert.equal(canRead([publish(next)], 'new'), true);
  assert.equal(canRead([], 'a'), false);
});
test('game and reputation filter', () =>
  assert.deepEqual(preview(items, { kind: 'game', system: 'PEGI', maxAge: 7, minScore: 80 }), [
    'd',
  ]));
const film = { title: 'One Piece', year: 2020, extension: 'mkv' };
test('flat and per-title previews', () => {
  assert.deepEqual(names([film], false), ['One Piece (2020).mkv']);
  assert.deepEqual(names([film]), ['One Piece (2020)/One Piece (2020).mkv']);
});
test('collisions and invalid titles block the plan', () => {
  assert.throws(() => names([film, { ...film, title: 'ONE PIECE' }]));
  assert.throws(() => names([{ ...film, title: '../x' }]));
});
