'use strict';
// Manual Windows check of the takeover primitives in src/native.js (T0).
// Only touches a throwaway Notepad that THIS script starts. Run: node scripts/verify-takeover.js
const { spawn, execFileSync } = require('child_process');
const native = require('../src/native');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ps = (s) => execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', s], { encoding: 'utf8' }).trim();
const results = [];
const check = (name, ok, note = '') => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} ${note}`); };

(async () => {
  if (!native.isWin) { console.log('Not Windows: nothing to verify.'); return; }
  const marker = `possession-test-${Date.now()}`;
  // A throwaway WinForms window in its own process, so closing it can never touch anything else.
  const form = `Add-Type -AssemblyName System.Windows.Forms; $f = New-Object Windows.Forms.Form; $f.Text = '${marker}'; $f.Width = 400; $f.Height = 200; $f.TopMost = $true; [Windows.Forms.Application]::Run($f)`;
  const child = spawn('powershell.exe', ['-NoProfile', '-Command', form], { stdio: 'ignore' });
  await sleep(4000);
  const info = ps(`$p = Get-Process | Where-Object { $_.MainWindowTitle -eq '${marker}' } | Select-Object -First 1; if ($p) { "$($p.Id)|$($p.MainWindowHandle)|$($p.ProcessName)" }`);
  const [pidS, hwndS, pname] = info.split('|');
  const pid = Number(pidS); const hwnd = Number(hwndS);
  if (pname && pname.toLowerCase() === 'windowsterminal') throw new Error('refusing: test window is hosted by Windows Terminal');
  check('test window launched', !!pid && !!hwnd, `pid=${pid} hwnd=${hwnd}`);
  if (!pid) return;

  // 1. Watcher: bring our window to the front and see if the watcher reports it.
  native.startWatcher();
  ps(`Add-Type -Name F -Namespace P -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);'; (New-Object -ComObject WScript.Shell).AppActivate(${pid}) | Out-Null; [P.F]::SetForegroundWindow([IntPtr]${hwnd}) | Out-Null`);
  await sleep(3000);
  const w = native.latestWindow();
  check('watcher produces output', !!w, w ? `title="${w.title}" owner=${w.owner.name}` : '');
  check('watcher sees our window in the foreground', !!w && w.title.includes(marker) && w.owner.processId === pid,
    '(can fail only because Windows refused to hand us the foreground)');
  native.stopWatcher();

  // 2. Minimize.
  const iconic = () => ps(`Add-Type -Name I -Namespace P -MemberDefinition '[DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);'; [P.I]::IsIconic([IntPtr]${hwnd})`);
  const before = iconic();
  native.minimizeWindow(hwnd);
  await sleep(2500);
  const after = iconic();
  check('minimizeWindow minimizes it', before === 'False' && after === 'True', `before=${before} after=${after}`);

  // 3. Soft close (WM_CLOSE to one window).
  native.softCloseWindow(hwnd);
  await sleep(3000);
  const alive = ps(`if (Get-Process -Id ${pid} -ErrorAction SilentlyContinue) { 'yes' } else { 'no' }`);
  check('softClose ends the process politely', alive === 'no', `alive=${alive}`);

  if (alive === 'yes') { try { ps(`Stop-Process -Id ${pid}`); } catch (e) { /* cleanup only */ } }
  console.log(`\n${results.filter((r) => r.ok).length}/${results.length} passed`);
})().catch((e) => { console.error(e); process.exit(1); });
