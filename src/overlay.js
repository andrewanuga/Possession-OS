'use strict';
// Click-through, always-on-top haunting layer. Intensity is driven only by the possession level.
const $ = (id) => document.getElementById(id);
let lastLevel = -1;
let state = null;
let ghostTimer = null;
let flickerTimer = null;
let whisperTimeout = null;

function applyLook(p, level) {
  const t = Math.max(0, (level - 1) / 9); // 0..1 from level 1
  // Cold blue at the start, blood red toward full possession.
  const r = Math.round(20 + t * 140), g = Math.round(40 - t * 30), b = Math.round(110 - t * 60);
  const alpha = level >= 2 ? (0.08 + t * 0.32) : 0;
  $('tint').style.background = `rgba(${r},${g},${b},${alpha})`;
  const v = level >= 4 ? t : 0; // vignette from 40%
  $('vignette').style.boxShadow = `inset 0 0 ${60 + v * 320}px ${v * 90}px rgba(0,0,0,${0.25 + v * 0.65})`;
  $('cracks').classList.toggle('on', level >= 5); // cracks from 50%
  $('root').classList.toggle('on', level >= 1);
}

function spawnGhost(level) {
  const el = document.createElement('div');
  el.className = 'ghost';
  el.textContent = Math.random() < 0.85 ? '\u{1F47B}' : '\u{1F480}';
  el.style.left = `${Math.random() * 90}vw`;
  el.style.top = `${Math.random() * 80}vh`;
  el.style.setProperty('--dx', `${(Math.random() - 0.5) * 40}vw`);
  el.style.setProperty('--dy', `${-10 - Math.random() * 25}vh`);
  el.style.setProperty('--r', `${(Math.random() - 0.5) * 50}deg`);
  el.style.fontSize = `${40 + level * 6 + Math.random() * 20}px`;
  el.style.animationDuration = `${6 + Math.random() * 5}s`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 12000);
}

function restartTimers(level) {
  clearInterval(ghostTimer); clearTimeout(flickerTimer);
  if (level >= 3) {
    ghostTimer = setInterval(() => spawnGhost(level), Math.max(600, 4200 - level * 380));
    scheduleFlicker(level);
  }
}

function scheduleFlicker(level) {
  flickerTimer = setTimeout(() => {
    const f = $('flash');
    const peak = 0.12 + (level / 10) * 0.45;
    f.style.transition = 'none'; f.style.opacity = String(peak);
    setTimeout(() => { f.style.transition = 'opacity .25s'; f.style.opacity = '0'; }, 70);
    scheduleFlicker(level);
  }, 2500 + Math.random() * Math.max(1500, 9000 - level * 800));
}

function showWhisper(text) {
  if (!text) return;
  const w = $('whisper');
  w.textContent = text;
  w.classList.add('on');
  clearTimeout(whisperTimeout);
  whisperTimeout = setTimeout(() => w.classList.remove('on'), 4200);
}

window.possession.onState((s) => {
  state = s;
  if (!s.armed) { $('root').classList.remove('on'); $('splash').classList.remove('on'); return; }
  applyLook(s.possession, s.level);
  $('badge').textContent = `\u{1F47B} ${Math.round(s.possession)}%  ${s.levelName}`;
  $('splash').classList.toggle('on', !!s.splash);
  if (s.level !== lastLevel) {
    if (s.level > lastLevel) showWhisper(s.whisper);
    restartTimers(s.level);
    lastLevel = s.level;
  }
});
