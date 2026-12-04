'use strict';
const path = require('path');
const fs = require('fs');
const {
  app, BrowserWindow, Tray, Menu, globalShortcut, ipcMain, screen,
  nativeImage, powerMonitor, Notification, dialog,
} = require('electron');
const {
  Possession, classify, isBrowser, validateExorcism, levelName,
  DEFAULT_BANNED, DEFAULT_ALLOWED,
} = require('./engine');
const { readTasksFile } = require('./tasks');
const native = require('./native');

const KILL_SWITCH = 'CommandOrControl+Alt+Shift+Q';
const IDLE_NEUTRAL_SEC = 120;
const SAFE_OWNERS = ['explorer', 'searchhost', 'searchapp', 'shellexperiencehost',
  'startmenuexperiencehost', 'taskmgr', 'textinputhost', 'lockapp',
  // Hosts of many windows or tabs: never touch them.
  'windowsterminal', 'conhost', 'openconsole', 'applicationframehost', 'systemsettings', 'cmd'];

const WHISPERS = [
  '', 'Psst... that tab again?', 'It is getting cold in here.', 'Did the screen just flicker?',
  'Your windows do not feel like yours anymore.', 'Something is watching your cursor.',
  'Back to work. Now.', 'This place is cursed. Leave it.',
  'Only the work remains.', 'You are almost mine.', 'FULL POSSESSION',
];

// ---------- state ----------
const S = {
  armed: false,
  contract: null,
  engine: null,
  cls: 'neutral',
  activeTitle: '',
  speed: 1,
  kiro: null,
  log: [],
  endsAt: 0,
  splash: false,
  summary: null, // end-of-session numbers (FR-14), in memory only
};

let dashboard = null;
let room = null;
let tray = null;
let overlays = [];
let loopTimer = null;
let tasksTimer = null;
let exorcismStart = 0;
const cooldown = new Map(); // key -> last action ms

function log(msg) {
  const t = new Date().toLocaleTimeString();
  S.log.unshift(`${t}  ${msg}`);
  S.log = S.log.slice(0, 40);
}

function publicState() {
  const e = S.engine;
  return {
    armed: S.armed,
    contract: S.contract,
    possession: e ? e.possession : 0,
    level: e ? e.level : 0,
    levelName: e ? e.name : 'Dormant',
    whisper: WHISPERS[e ? e.level : 0],
    cls: S.cls,
    activeTitle: S.activeTitle,
    speed: S.speed,
    kiro: S.kiro,
    log: S.log,
    endsAt: S.endsAt,
    splash: S.splash,
    summary: S.summary,
    killSwitch: KILL_SWITCH.replace('CommandOrControl', 'Ctrl'),
    defaults: { banned: DEFAULT_BANNED, allowed: DEFAULT_ALLOWED },
  };
}

function broadcast() {
  const st = publicState();
  for (const w of [dashboard, room, ...overlays]) {
    if (w && !w.isDestroyed()) w.webContents.send('state', st);
  }
  if (tray) {
    tray.setToolTip(S.armed ? `Possession ${Math.round(st.possession)}% - ${st.levelName}` : 'Possession (dormant)');
  }
}

// ---------- settings ----------
function settingsPath() { return path.join(app.getPath('userData'), 'contract.json'); }
function loadContract() {
  try { return JSON.parse(fs.readFileSync(settingsPath(), 'utf8')); } catch (e) { return null; }
}
function saveContract(c) {
  try { fs.writeFileSync(settingsPath(), JSON.stringify(c, null, 2)); } catch (e) { /* non-fatal */ }
}

function cleanList(v, fallback) {
  const arr = Array.isArray(v) ? v : String(v || '').split(/[\n,]/);
  const out = arr.map((s) => String(s).trim()).filter(Boolean).slice(0, 80);
  return out.length ? out : fallback;
}

// ---------- windows ----------
function createDashboard() {
  dashboard = new BrowserWindow({
    width: 980, height: 760, minWidth: 820, minHeight: 640,
    backgroundColor: '#0b0b12', title: 'Possession', autoHideMenuBar: true,
    icon: path.join(__dirname, '..', 'assets', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true },
  });
  dashboard.loadFile(path.join(__dirname, 'index.html'));
  dashboard.on('close', (e) => {
    if (!app.isQuitting) { e.preventDefault(); dashboard.hide(); }
  });
}

function createOverlays() {
  destroyOverlays();
  for (const d of screen.getAllDisplays()) {
    const w = new BrowserWindow({
      x: d.bounds.x, y: d.bounds.y, width: d.bounds.width, height: d.bounds.height,
      transparent: true, frame: false, resizable: false, movable: false,
      hasShadow: false, skipTaskbar: true, focusable: false, show: false,
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true },
    });
    w.setAlwaysOnTop(true, 'screen-saver');
    w.setIgnoreMouseEvents(true);
    w.loadFile(path.join(__dirname, 'overlay.html'));
    w.once('ready-to-show', () => { w.showInactive(); broadcast(); });
    overlays.push(w);
  }
}

function destroyOverlays() {
  for (const w of overlays) if (w && !w.isDestroyed()) w.destroy();
  overlays = [];
}

function showRoom() {
  if (room && !room.isDestroyed()) { room.show(); return; }
  // Shell mode: a full-screen desktop on the primary display. Not always-on-top, so allowed
  // apps open above it, and not kiosk-locked: kill switch, tray and the Disarm button all work.
  const d = screen.getPrimaryDisplay().bounds;
  room = new BrowserWindow({
    x: d.x, y: d.y, width: d.width, height: d.height,
    frame: false, resizable: false, movable: false, skipTaskbar: true,
    backgroundColor: '#0b0b12',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true },
  });
  room.loadFile(path.join(__dirname, 'room.html'), { query: { shell: '1' } });
  room.once('ready-to-show', broadcast);
  room.on('closed', () => { room = null; });
}

function hideRoom() {
  if (room && !room.isDestroyed()) room.destroy();
  room = null;
}

function setTray(level) {
  if (!tray) return;
  const file = level >= 3 ? 'ghost-red.png' : 'ghost.png';
  tray.setImage(nativeImage.createFromPath(path.join(__dirname, '..', 'assets', file)).resize({ width: 16, height: 16 }));
}

// ---------- contract lifecycle ----------
function summon(raw) {
  const contract = {
    goal: String(raw.goal || 'Do the work').slice(0, 140),
    banned: cleanList(raw.banned, DEFAULT_BANNED),
    allowed: cleanList(raw.allowed, DEFAULT_ALLOWED),
    rampMinutes: Math.max(1, Math.min(120, Number(raw.rampMinutes) || 10)),
    durationMinutes: Math.max(5, Math.min(600, Number(raw.durationMinutes) || 90)),
    tasksPath: String(raw.tasksPath || ''),
    gentleMode: Boolean(raw.gentleMode),
  };
  saveContract(contract);
  S.contract = contract;
  S.engine = new Possession({ rampMinutes: contract.rampMinutes, speed: S.speed });
  S.armed = true;
  S.cls = 'neutral';
  S.splash = false;
  S.summary = null;
  S.endsAt = Date.now() + contract.durationMinutes * 60000;
  S.kiro = null;
  cooldown.clear();
  log(`Contract signed: "${contract.goal}" for ${contract.durationMinutes} min`);
  createOverlays();
  startLoops();
  setTray(0);
  broadcast();
  if (dashboard) dashboard.minimize();
}

function disarm(reason) {
  if (!S.armed) return;
  S.armed = false;
  S.summary = { ...S.engine.summary(), goal: S.contract.goal, ended: reason || 'Disarmed' };
  stopLoops();
  destroyOverlays();
  hideRoom();
  setTray(0);
  log(reason || 'Disarmed');
  broadcast();
  if (dashboard && !dashboard.isDestroyed()) { dashboard.show(); dashboard.focus(); }
}

function notify(title, body) {
  try { new Notification({ title, body, silent: false }).show(); } catch (e) { /* ignore */ }
}

// ---------- the haunting loop ----------
function isOurs(win) {
  const name = String(win.owner && win.owner.name).toLowerCase();
  return (win.owner && win.owner.processId === process.pid) || name === 'possession' || name === 'electron';
}

function due(key, ms) {
  const now = Date.now();
  if ((cooldown.get(key) || 0) + ms > now) return false;
  cooldown.set(key, now);
  return true;
}

function tick() {
  if (!S.armed) return;
  if (Date.now() >= S.endsAt) { finish('Contract time is up. The haunting ends.'); return; }

  const win = native.latestWindow();
  const ours = win && isOurs(win);
  S.activeTitle = win ? `${win.owner.name}: ${win.title}`.slice(0, 120) : '';

  let cls = 'neutral';
  if (win && !ours) {
    cls = powerMonitor.getSystemIdleTime() > IDLE_NEUTRAL_SEC ? 'neutral' : classify(win, S.contract);
  }
  S.cls = ours ? 'hold' : cls;

  const e = S.engine;
  if (!ours) {
    const r = e.tick(1, cls);
    if (r.levelChanged) onLevelChange(r.from, r.to);
  }

  if (win && !ours) enforce(win, cls);
  broadcast();
}

function enforce(win, cls) {
  const level = S.engine.level;
  const owner = String(win.owner.name || '').toLowerCase();
  if (!win.title || SAFE_OWNERS.some((s) => owner.includes(s))) return;

  // 60+: distracting windows get shoved down.
  if (level >= 6 && cls === 'distraction' && due(`min:${win.id}`, 4000)) {
    native.minimizeWindow(win.id);
    log(`Shoved away: ${win.owner.name}`);
  }
  // 70+: distracting desktop apps (never whole browsers) are asked to close.
  if (level >= 7 && cls === 'distraction' && !isBrowser(win) && due(`close:${win.id}`, 30000)) {
    native.softCloseWindow(win.id);
    log(`Banished: ${win.owner.name}`);
  }
  // 90+: anything that is not on the allowed list is minimized.
  if (level >= 9 && cls !== 'focus' && due(`lock:${win.id}`, 4000)) {
    native.minimizeWindow(win.id);
    log(`Locked out: ${win.owner.name}`);
  }
}

function onLevelChange(from, to) {
  log(`${levelName(from)} -> ${levelName(to)} (${Math.round(S.engine.possession)}%)`);
  setTray(to);
  if (to > from && WHISPERS[to]) notify(`Possession ${to * 10}%`, WHISPERS[to]);
  if (to >= 9) showRoom(); else hideRoom();
  if (to === 10 && from < 10) {
    S.splash = true;
    setTimeout(() => { S.splash = false; broadcast(); }, 5000);
  }
}

function startLoops() {
  stopLoops();
  native.startWatcher();
  loopTimer = setInterval(tick, 1000);
  tasksTimer = setInterval(pollTasks, 2000);
}

function stopLoops() {
  native.stopWatcher();
  clearInterval(loopTimer); clearInterval(tasksTimer);
  loopTimer = null; tasksTimer = null;
}

// ---------- Kiro tasks.md integration ----------
function pollTasks() {
  if (!S.armed || !S.contract.tasksPath) return;
  const t = readTasksFile(S.contract.tasksPath);
  if (!t || !t.total) return;
  S.kiro = t;
  const gained = S.engine.applyTaskProgress(t.done);
  if (gained > 0) {
    log(`Kiro: ${gained} task(s) ticked, the demon retreats (${t.done}/${t.total})`);
    const before = S.engine.level;
    onLevelChange(before, S.engine.level);
  }
  if (t.done === t.total) finish('Every Kiro task is done. The spirit is at peace.');
}

function finish(msg) {
  notify('Contract fulfilled', msg);
  disarm(msg);
}

// ---------- IPC ----------
ipcMain.handle('state:get', () => publicState());
ipcMain.handle('contract:summon', (_e, c) => { summon(c || {}); return publicState(); });
ipcMain.handle('contract:disarm', () => { disarm('Disarmed from the dashboard'); });
ipcMain.handle('contract:finish', () => { finish('You finished the work. Well done.'); });
ipcMain.handle('debug:feed', (_e, n) => {
  if (!S.armed) return;
  const before = S.engine.level;
  S.engine.feed(Number(n) || 10);
  if (S.engine.level !== before) onLevelChange(before, S.engine.level);
  broadcast();
});
ipcMain.handle('debug:speed', (_e, n) => {
  S.speed = [1, 10, 60].includes(Number(n)) ? Number(n) : 1;
  if (S.engine) S.engine.speed = S.speed;
  broadcast();
});
ipcMain.handle('tasks:pick', async () => {
  const r = await dialog.showOpenDialog(dashboard, {
    title: 'Pick a Kiro tasks.md', properties: ['openFile'],
    filters: [{ name: 'Markdown', extensions: ['md'] }],
  });
  return r.canceled ? '' : r.filePaths[0];
});
ipcMain.handle('exorcism:begin', () => { exorcismStart = Date.now(); });
ipcMain.handle('exorcism:complete', (_e, reason) => {
  if (!S.armed) return { ok: false, why: 'No active contract.' };
  const waited = exorcismStart ? (Date.now() - exorcismStart) / 1000 : 0;
  const v = validateExorcism(reason, waited);
  if (!v.ok) return v;
  const before = S.engine.level;
  S.engine.exorcise(30);
  exorcismStart = 0;
  log(`Exorcism performed: "${String(reason).trim().slice(0, 60)}"`);
  onLevelChange(before, S.engine.level);
  broadcast();
  return { ok: true };
});

// ---------- app ----------
if (!app.requestSingleInstanceLock()) app.quit();

app.whenReady().then(() => {
  const saved = loadContract();
  if (saved) S.contract = saved;
  createDashboard();

  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, '..', 'assets', 'ghost.png')).resize({ width: 16, height: 16 }));
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Possession', click: () => { dashboard.show(); dashboard.focus(); } },
    { label: 'Disarm (kill switch)', click: () => disarm('Disarmed from the tray') },
    { type: 'separator' },
    { label: 'Quit', click: () => { app.isQuitting = true; app.quit(); } },
  ]));
  tray.on('click', () => { dashboard.show(); dashboard.focus(); });

  // The kill switch always works, whatever level the haunting has reached.
  globalShortcut.register(KILL_SWITCH, () => disarm('Kill switch pressed'));
  setTimeout(broadcast, 800);
});

app.on('before-quit', () => { app.isQuitting = true; });
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => { /* stay in the tray */ });
