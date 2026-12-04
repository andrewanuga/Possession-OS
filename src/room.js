'use strict';
const $ = (id) => document.getElementById(id);
const RITUAL_SECONDS = 60;
const MIN_CHARS = 30;
let ritualStart = 0;
let ritualTimer = null;
let lastState = null;

function clock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s left`;
}

const SHELL = new URLSearchParams(location.search).get('shell') === '1';
if (SHELL) document.body.classList.add('shell');
$('disarm').onclick = () => window.possession.disarm();

function render(s) {
  lastState = s;
  if (!s.armed) return;
  if (SHELL) {
    $('clock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    $('tbLvl').textContent = `${Math.round(s.possession)}% ${s.levelName}`;
  }
  $('goal').textContent = s.contract.goal;
  $('fill').style.width = `${s.possession}%`;
  $('lvl').textContent = `${Math.round(s.possession)}% ${s.levelName}`;
  $('left').textContent = clock(s.endsAt - Date.now());
  $('kiroBox').classList.toggle('hidden', !s.kiro);
  if (s.kiro) $('kiro').textContent = `${s.kiro.done}/${s.kiro.total} done`;
  const chips = $('allowed');
  if (!chips.childElementCount) {
    s.contract.allowed.slice(0, 18).forEach((a) => {
      const c = document.createElement('span');
      c.textContent = a;
      chips.appendChild(c);
    });
  }
}

function updateRitual() {
  const waited = (Date.now() - ritualStart) / 1000;
  const chars = $('reason').value.trim().length;
  const ready = waited >= RITUAL_SECONDS && chars >= MIN_CHARS;
  $('confirm').disabled = !ready;
  if (waited < RITUAL_SECONDS) $('confirm').textContent = `Wait ${Math.ceil(RITUAL_SECONDS - waited)}s...`;
  else if (chars < MIN_CHARS) $('confirm').textContent = `Write ${MIN_CHARS - chars} more characters`;
  else $('confirm').textContent = 'Complete the exorcism';
}

$('exo').onclick = async () => {
  $('ritual').classList.remove('hidden');
  ritualStart = Date.now();
  await window.possession.beginExorcism();
  clearInterval(ritualTimer);
  ritualTimer = setInterval(updateRitual, 250);
  updateRitual();
};
$('reason').oninput = updateRitual;
$('confirm').onclick = async () => {
  const r = await window.possession.exorcise($('reason').value);
  if (!r.ok) $('msg').textContent = r.why;
};
$('finish').onclick = () => window.possession.finish();

window.possession.onState(render);
window.possession.getState().then(render);
setInterval(() => { if (lastState) render(lastState); }, 1000);
