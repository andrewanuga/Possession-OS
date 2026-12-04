'use strict';
const $ = (id) => document.getElementById(id);
const LADDER = ['Whispers', 'Chill', 'Flicker', 'Poltergeist', 'Haunting', 'Shove', 'Curse', 'Lockdown', 'Possession', 'Full Possession'];
const LADDER_NOTE = [
  'Notification whispers', 'Cold screen tint', 'Flickers and ghosts', 'Vignette closes in', 'Cracks appear',
  'Distractions shoved away', 'Desktop distractions closed', 'Only allowed apps survive', 'Focus room opens', 'Full possession',
];
let formFilled = false;
let ladderBuilt = false;

function fillForm(s) {
  if (formFilled) return;
  const c = s.contract;
  $('goal').value = c ? c.goal : '';
  $('duration').value = c ? c.durationMinutes : 90;
  $('ramp').value = c ? c.rampMinutes : 10;
  $('banned').value = (c ? c.banned : s.defaults.banned).join(', ');
  $('allowed').value = (c ? c.allowed : s.defaults.allowed).join(', ');
  $('tasks').value = c ? c.tasksPath : '';
  $('gentle').checked = c ? !!c.gentleMode : false;
  document.body.classList.toggle('gentle', $('gentle').checked);
  $('kill').textContent = s.killSwitch;
  formFilled = true;
}

function buildLadder() {
  if (ladderBuilt) return;
  $('ladder').innerHTML = '';
  LADDER.forEach((name, i) => {
    const d = document.createElement('div');
    d.className = 'step';
    d.id = `step${i + 1}`;
    const strong = document.createElement('b');
    strong.textContent = `${(i + 1) * 10}% ${name}`;
    d.appendChild(strong);
    d.appendChild(document.createElement('br'));
    d.appendChild(document.createTextNode(LADDER_NOTE[i]));
    $('ladder').appendChild(d);
  });
  ladderBuilt = true;
}

function secondsToClock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
}

function fmtDur(sec) {
  const m = Math.floor(sec / 60);
  return m ? `${m}m ${String(Math.floor(sec % 60)).padStart(2, '0')}s` : `${Math.floor(sec)}s`;
}

function renderSummary(sum) {
  $('summary').classList.toggle('hidden', !sum);
  if (!sum) return;
  $('sumEnded').textContent = `"${sum.goal}": ${sum.ended}`;
  const cells = [
    ['Distracted', fmtDur(sum.distractionSec)], ['Focused', fmtDur(sum.focusSec)],
    ['Peak level', `${sum.peakLevel} / 10`], ['Exorcisms', String(sum.exorcisms)],
    ['Tasks ticked', String(sum.tasksTicked)],
  ];
  $('sumGrid').innerHTML = '';
  for (const [label, value] of cells) {
    const d = document.createElement('div');
    const v = document.createElement('div'); v.className = 'pct'; v.style.fontSize = '26px'; v.textContent = value;
    const l = document.createElement('div'); l.className = 'note'; l.style.margin = '0'; l.textContent = label;
    d.appendChild(v); d.appendChild(l);
    $('sumGrid').appendChild(d);
  }
}

function render(s) {
  fillForm(s);
  renderSummary(s.armed ? null : s.summary);
  $('setup').classList.toggle('hidden', s.armed);
  $('live').classList.toggle('hidden', !s.armed);
  $('speed').value = String(s.speed);
  if (!s.armed) return;
  buildLadder();
  $('pct').textContent = `${Math.round(s.possession)}%`;
  $('lvl').textContent = s.levelName;
  $('whisper').textContent = s.whisper || '';
  $('fill').style.width = `${s.possession}%`;
  $('cls').textContent = s.cls;
  $('cls').className = `pill ${s.cls}`;
  $('win').textContent = s.activeTitle;
  for (let i = 1; i <= 10; i++) $(`step${i}`).classList.toggle('on', s.level >= i);
  const kiro = s.kiro ? ` | Kiro tasks ${s.kiro.done}/${s.kiro.total}` : '';
  $('meta').textContent = `Goal: ${s.contract.goal} | time left ${secondsToClock(s.endsAt - Date.now())}${kiro}`;
  $('log').textContent = s.log.join('\n');
}

$('summon').onclick = () => window.possession.summon({
  goal: $('goal').value,
  durationMinutes: $('duration').value,
  rampMinutes: $('ramp').value,
  banned: $('banned').value,
  allowed: $('allowed').value,
  tasksPath: $('tasks').value,
  gentleMode: $('gentle').checked,
});
$('gentle').addEventListener('change', (e) => document.body.classList.toggle('gentle', e.target.checked));
$('browse').onclick = async () => { const p = await window.possession.pickTasksFile(); if (p) $('tasks').value = p; };
$('disarm').onclick = () => window.possession.disarm();
$('finish').onclick = () => window.possession.finish();
$('feed').onclick = () => window.possession.feed(10);
$('speed').onchange = (e) => window.possession.setSpeed(e.target.value);

// Sound (FR-15): cues on level change. Muted by default in Gentle mode unless the user chose otherwise.
let lastLevel = null;
function isMuted(s) {
  const saved = localStorage.getItem('possession.muted');
  return saved === null ? !!(s.contract && s.contract.gentleMode) : saved === '1';
}
function handleSound(s) {
  if (!s.armed) { lastLevel = null; return; }
  if (lastLevel !== null) {
    const cue = window.PossessionSound.soundFor(lastLevel, s.level, isMuted(s));
    if (cue) window.PossessionSound.play(cue);
  }
  lastLevel = s.level;
}
$('mute').checked = localStorage.getItem('possession.muted') === '1';
$('mute').onchange = (e) => localStorage.setItem('possession.muted', e.target.checked ? '1' : '0');
$('summon').addEventListener('click', () => {
  window.PossessionSound.unlock(); // user gesture so audio can start
  if (localStorage.getItem('possession.muted') === null) $('mute').checked = $('gentle').checked;
});

window.possession.onState((s) => { render(s); handleSound(s); });
window.possession.getState().then(render);
