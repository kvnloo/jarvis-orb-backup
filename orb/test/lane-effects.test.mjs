import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLaneEffects, laneReaction } from '../src/lane-effects.js';

test('a lane buds from the surface, pinches off, then follows the same path back', () => {
  const fx = createLaneEffects();
  assert.equal(fx.spawn('draft'), true);
  fx.advance(0.25);
  assert.equal(fx.slots[0].pose.detached, false);
  assert.ok(fx.slots[0].pose.bulge > 0);
  fx.advance(0.4);
  assert.equal(fx.slots[0].pose.detached, false);
  assert.ok(fx.slots[0].pose.neck < fx.slots[0].pose.head / 2);
  fx.advance(0.5);
  assert.equal(fx.slots[0].pose.detached, true);
  fx.retire('draft');
  fx.advance(0.25);
  assert.equal(fx.slots[0].pose.detached, true);
  fx.advance(0.25);
  assert.equal(fx.slots[0].pose.detached, false);
  fx.advance(1);
  assert.equal(fx.slots[0].id, null);
});

test('capacity is bounded; reversing a transition does not reset its pose', () => {
  const fx = createLaneEffects();
  assert.equal(fx.spawn(''), false);
  for (const id of ['a', 'b', 'c']) assert.equal(fx.spawn(id), true);
  assert.equal(fx.spawn('d'), false);
  fx.advance(0.4);
  const before = fx.slots[1].pose;
  assert.equal(fx.retire('b'), true);
  fx.advance(0);
  assert.deepEqual(fx.slots[1].pose, before);
  fx.advance(2);
  assert.equal(fx.spawn('d'), true);
  assert.equal(fx.retire('unknown'), false);
});

test('reduced motion settles each lane immediately without a bulge', () => {
  const fx = createLaneEffects({ reducedMotion: true });
  fx.spawn('draft');
  assert.equal(fx.slots[0].pose.detached, true);
  assert.equal(fx.slots[0].pose.bulge, 0);
  fx.retire('draft');
  assert.equal(fx.slots[0].id, null);
});

test('semantic reactions use existing event names and reject unknown cues', () => {
  assert.equal(laneReaction('absorb').event, 'memory_save');
  assert.equal(laneReaction('verify').event, 'entity_update');
  assert.equal(laneReaction('conflict').color, 0xF25536);
  assert.equal(laneReaction('compact').duration, 1.1);
  assert.equal(laneReaction('constructor'), undefined);
});
