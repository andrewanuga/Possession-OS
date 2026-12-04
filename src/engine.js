'use strict';
// Possession engine: pure logic, no Electron or OS calls, so it is unit-testable.

const LEVEL_NAMES = [
  'Dormant',      // 0-9
  'Whispers',     // 10
  'Chill',        // 20
  'Flicker',      // 30
  'Poltergeist',  // 40
  'Haunting',     // 50
  'Shove',        // 60
  'Curse',        // 70
  'Lockdown',     // 80
  'Possession',   // 90
  'Full Possession', // 100
];

const DEFAULT_BANNED = [
  'youtube', 'netflix', 'tiktok', 'instagram', 'facebook', 'twitter', 'x.com',
  'reddit', 'twitch', 'primevideo', 'prime video', 'disney+', 'showmax',
  'vlc', 'movie', 'fzmovies', 'netnaija', '9jarocks', 'steam', 'epic games',
];

const DEFAULT_ALLOWED = ['kiro', 'code', 'visual studio', 'terminal', 'powershell',
  'github', 'stackoverflow', 'docs', 'notion', 'figma', 'chatgpt', 'claude'];

const BROWSERS = ['chrome', 'msedge', 'edge', 'firefox', 'brave', 'opera'];

function levelFor(possession) {
  return Math.max(0, Math.min(10, Math.floor(possession / 10)));
}

function levelName(level) {
  return LEVEL_NAMES[Math.max(0, Math.min(10, level))];
}

function norm(s) {
  return String(s || '').toLowerCase();
}

// win: { title, owner: { name, path } } (built by native.js)
function classify(win, contract) {
  if (!win) return 'neutral';
  const hay = [win.title, win.owner && win.owner.name, win.owner && win.owner.path]
    .map(norm).join(' | ');
  const banned = (contract.banned || []).map(norm).filter(Boolean);
  const allowed = (contract.allowed || []).map(norm).filter(Boolean);
  // Allowed wins ties: "YouTube - React tutorial - Visual Studio Code" is work.
  // But a banned hit in a *browser* title beats an allowed word elsewhere in it,
  // otherwise "youtube - how to code" would count as focus. Browser titles only
  // count as allowed when the allowed keyword is a site/app name AND no banned hit.
  const isBanned = banned.some((k) => hay.includes(k));
  const isAllowed = allowed.some((k) => hay.includes(k));
  if (isBanned && !(isAllowed && !isBrowser(win))) return 'distraction';
  if (isAllowed) return 'focus';
  return 'neutral';
}

function isBrowser(win) {
  const name = norm(win && win.owner && win.owner.name);
  return BROWSERS.some((b) => name.includes(b));
}

class Possession {
  constructor(opts = {}) {
    this.possession = opts.start || 0;
    // Minutes of pure distraction needed to go 0 -> 100 at 1x speed.
    this.rampMinutes = opts.rampMinutes || 10;
    this.speed = opts.speed || 1;
    this.drainRatio = opts.drainRatio || 0.6; // focus drains slower than distraction fills
    this.driftRatio = opts.driftRatio || 0.1; // neutral time heals very slowly
    this.taskDelta = opts.taskDelta || 8;     // % pushed back per Kiro task ticked
    this.lastTasksDone = null;
    this._resetStats();
  }

  _resetStats() {
    this.stats = { distractionSec: 0, focusSec: 0, neutralSec: 0, peakLevel: this.level, exorcisms: 0, tasksTicked: 0 };
  }

  // End-of-session numbers (FR-14). Seconds are real elapsed time, not scaled by demo speed.
  summary() { return { ...this.stats }; }

  get level() { return levelFor(this.possession); }
  get name() { return levelName(this.level); }

  _clamp() {
    this.possession = Math.max(0, Math.min(100, this.possession));
    if (this.stats && this.level > this.stats.peakLevel) this.stats.peakLevel = this.level;
  }

  // dtSec: seconds since last tick. cls: 'distraction' | 'focus' | 'neutral'.
  // Returns { levelChanged, from, to }.
  tick(dtSec, cls) {
    const before = this.level;
    const key = cls === 'distraction' ? 'distractionSec' : cls === 'focus' ? 'focusSec' : 'neutralSec';
    this.stats[key] += dtSec;
    const perSec = (100 / (this.rampMinutes * 60)) * this.speed;
    if (cls === 'distraction') this.possession += perSec * dtSec;
    else if (cls === 'focus') this.possession -= perSec * this.drainRatio * dtSec;
    else this.possession -= perSec * this.driftRatio * dtSec;
    this._clamp();
    return { levelChanged: this.level !== before, from: before, to: this.level };
  }

  feed(amount = 10) { this.possession += amount; this._clamp(); }

  // Called when the Kiro tasks.md progress is re-read.
  applyTaskProgress(done) {
    if (this.lastTasksDone === null) { this.lastTasksDone = done; return 0; }
    const gained = done - this.lastTasksDone;
    this.lastTasksDone = done;
    if (gained > 0) {
      this.stats.tasksTicked += gained;
      this.possession -= gained * this.taskDelta;
      this._clamp();
    }
    return gained;
  }

  // Exorcism ritual completed: release, but not to zero (you earned a retry).
  exorcise(releaseTo = 30) {
    this.possession = Math.min(this.possession, releaseTo);
    this.stats.exorcisms += 1;
    this._clamp();
  }

  reset() { this.possession = 0; this.lastTasksDone = null; this._resetStats(); }
}

// Exorcism requires a real reason and a cooldown, to add friction, not a wall.
function validateExorcism(reason, secondsWaited, minChars = 30, minSeconds = 60) {
  const text = String(reason || '').trim();
  if (text.length < minChars) return { ok: false, why: `Write at least ${minChars} characters (${text.length} so far).` };
  if (secondsWaited < minSeconds) return { ok: false, why: `The ritual needs ${minSeconds - Math.floor(secondsWaited)}s more.` };
  return { ok: true };
}

module.exports = {
  LEVEL_NAMES, DEFAULT_BANNED, DEFAULT_ALLOWED, BROWSERS,
  levelFor, levelName, classify, isBrowser, Possession, validateExorcism,
};
