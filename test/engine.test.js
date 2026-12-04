'use strict';
const test = require('node:test');
const assert = require('node:assert');
const {
  levelFor, levelName, classify, Possession, validateExorcism, DEFAULT_BANNED, DEFAULT_ALLOWED,
} = require('../src/engine');
const { parseTasks } = require('../src/tasks');

const contract = { banned: DEFAULT_BANNED, allowed: DEFAULT_ALLOWED };
const win = (title, name = 'app') => ({ title, owner: { name, path: '' } });

test('levelFor maps percentage to 0..10', () => {
  assert.strictEqual(levelFor(0), 0);
  assert.strictEqual(levelFor(9.9), 0);
  assert.strictEqual(levelFor(10), 1);
  assert.strictEqual(levelFor(59), 5);
  assert.strictEqual(levelFor(100), 10);
  assert.strictEqual(levelName(10), 'Full Possession');
});

test('classify: banned, allowed, neutral', () => {
  assert.strictEqual(classify(win('Squid Game - Netflix', 'chrome'), contract), 'distraction');
  assert.strictEqual(classify(win('main.dart - Visual Studio Code', 'Code'), contract), 'focus');
  assert.strictEqual(classify(win('Calculator', 'Calculator'), contract), 'neutral');
});

test('classify: a browser title naming YouTube is a distraction even if it says "code"', () => {
  assert.strictEqual(classify(win('learn code - YouTube', 'chrome'), contract), 'distraction');
});

test('classify: a native allowed app wins over a banned word in its title', () => {
  assert.strictEqual(classify(win('netflix-clone - Visual Studio Code', 'Code'), contract), 'focus');
});

test('distraction raises possession; 10 minutes at 1x reaches 100', () => {
  const p = new Possession({ rampMinutes: 10 });
  for (let i = 0; i < 600; i++) p.tick(1, 'distraction');
  assert.ok(Math.abs(p.possession - 100) < 0.001);
  assert.strictEqual(p.level, 10);
});

test('focus drains slower than distraction fills; never below 0 or above 100', () => {
  const p = new Possession({ start: 50, rampMinutes: 10 });
  for (let i = 0; i < 60; i++) p.tick(1, 'focus');
  assert.ok(p.possession < 50 && p.possession > 40);
  for (let i = 0; i < 10000; i++) p.tick(1, 'focus');
  assert.strictEqual(p.possession, 0);
  for (let i = 0; i < 10000; i++) p.tick(1, 'distraction');
  assert.strictEqual(p.possession, 100);
});

test('speed multiplier scales the ramp', () => {
  const p = new Possession({ rampMinutes: 10, speed: 60 });
  for (let i = 0; i < 10; i++) p.tick(1, 'distraction');
  assert.ok(Math.abs(p.possession - 100) < 0.001);
});

test('tick reports level changes', () => {
  const p = new Possession({ start: 9.9, rampMinutes: 10 });
  const r = p.tick(1, 'distraction');
  assert.strictEqual(r.levelChanged, true);
  assert.strictEqual(r.to, 1);
});

test('Kiro task progress pushes the demon back, first read only sets the baseline', () => {
  const p = new Possession({ start: 50 });
  assert.strictEqual(p.applyTaskProgress(2), 0);
  assert.strictEqual(p.possession, 50);
  assert.strictEqual(p.applyTaskProgress(4), 2);
  assert.strictEqual(p.possession, 34);
  assert.strictEqual(p.applyTaskProgress(3), -1); // un-ticking does not add possession
  assert.strictEqual(p.possession, 34);
});

test('exorcise releases to at most 30 and never raises', () => {
  const p = new Possession({ start: 100 });
  p.exorcise();
  assert.strictEqual(p.possession, 30);
  const q = new Possession({ start: 10 });
  q.exorcise();
  assert.strictEqual(q.possession, 10);
});

test('exorcism needs a real reason and a wait', () => {
  assert.strictEqual(validateExorcism('too short', 90).ok, false);
  assert.strictEqual(validateExorcism('I need a break because my eyes hurt badly', 10).ok, false);
  assert.strictEqual(validateExorcism('I need a break because my eyes hurt badly', 60).ok, true);
});

test('parseTasks counts Kiro checkboxes', () => {
  const md = `# Tasks\n- [x] 1. Scaffold\n  - [x] 1.1 Init\n- [ ] 2. Engine\n- [-] 3. UI\n* [X] 4. Tests\nnot a task [x]`;
  assert.deepStrictEqual(parseTasks(md), { done: 3, total: 5 });
  assert.deepStrictEqual(parseTasks(''), { done: 0, total: 0 });
});

test('summary counts time per class, peak level, exorcisms and ticked tasks (FR-14)', () => {
  const p = new Possession({ rampMinutes: 10 });
  for (let i = 0; i < 120; i++) p.tick(1, 'distraction'); // 20% at 1x
  for (let i = 0; i < 30; i++) p.tick(1, 'focus');
  for (let i = 0; i < 10; i++) p.tick(1, 'neutral');
  p.applyTaskProgress(1);
  p.applyTaskProgress(3); // +2 ticked
  p.applyTaskProgress(2); // un-tick must not count
  p.exorcise();
  const s = p.summary();
  assert.strictEqual(s.distractionSec, 120);
  assert.strictEqual(s.focusSec, 30);
  assert.strictEqual(s.neutralSec, 10);
  assert.strictEqual(s.peakLevel, 2);
  assert.strictEqual(s.exorcisms, 1);
  assert.strictEqual(s.tasksTicked, 2);
});

test('peak level also tracks manual feeding, and reset clears stats', () => {
  const p = new Possession();
  p.feed(100);
  p.exorcise();
  assert.strictEqual(p.summary().peakLevel, 10);
  p.reset();
  assert.deepStrictEqual(p.summary(), {
    distractionSec: 0, focusSec: 0, neutralSec: 0, peakLevel: 0, exorcisms: 0, tasksTicked: 0,
  });
});

test('soundFor picks a cue per level change and respects mute (FR-15)', () => {
  const { soundFor } = require('../src/sound');
  assert.strictEqual(soundFor(2, 3, false), 'whisper');
  assert.strictEqual(soundFor(8, 9, false), 'toll');
  assert.strictEqual(soundFor(5, 4, false), 'chime');
  assert.strictEqual(soundFor(3, 3, false), null);
  assert.strictEqual(soundFor(2, 3, true), null);
});
