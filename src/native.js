'use strict';
// Thin, Windows-only OS access with zero native npm dependencies (just PowerShell + user32).
// Everything is a no-op elsewhere, so the app still runs for demos (use "Feed the ghost").
const { spawn, execFile } = require('child_process');

const isWin = process.platform === 'win32';

// One persistent PowerShell process prints the foreground window once per second as JSON.
const WATCHER_PS = `
$ErrorActionPreference = 'SilentlyContinue'
Add-Type -TypeDefinition @"
using System; using System.Runtime.InteropServices; using System.Text;
public class FG {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
}
"@
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
while ($true) {
  $h = [FG]::GetForegroundWindow()
  [uint32]$procId = 0
  [void][FG]::GetWindowThreadProcessId($h, [ref]$procId)
  $sb = New-Object System.Text.StringBuilder 512
  [void][FG]::GetWindowText($h, $sb, 512)
  $p = Get-Process -Id $procId
  $o = [pscustomobject]@{ id = [int64]$h; title = $sb.ToString(); pid = [int]$procId; name = [string]$p.ProcessName; path = [string]$p.Path }
  [Console]::Out.WriteLine(($o | ConvertTo-Json -Compress))
  Start-Sleep -Milliseconds 1000
}
`;

let watcher = null;
let latest = null;
let buf = '';

function startWatcher() {
  if (!isWin || watcher) return;
  const encoded = Buffer.from(WATCHER_PS, 'utf16le').toString('base64');
  watcher = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded],
    { windowsHide: true });
  watcher.stdout.setEncoding('utf8');
  watcher.stdout.on('data', (chunk) => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      try {
        const o = JSON.parse(line);
        // Same shape the engine expects: { id, title, owner: { name, processId, path } }
        latest = { id: o.id, title: o.title || '', owner: { name: o.name || '', processId: o.pid, path: o.path || '' } };
      } catch (e) { /* ignore a partial line */ }
    }
  });
  watcher.on('exit', () => { watcher = null; });
}

function stopWatcher() {
  if (watcher) { try { watcher.kill(); } catch (e) { /* ignore */ } }
  watcher = null; latest = null; buf = '';
}

function latestWindow() { return latest; }

function ps(script) {
  if (!isWin) return;
  execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script],
    { windowsHide: true }, () => {});
}

// Minimize a window by HWND.
function minimizeWindow(hwnd) {
  const id = Number(hwnd);
  if (!Number.isInteger(id) || id <= 0) return;
  ps(`Add-Type -Name W -Namespace P -MemberDefinition '[DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h,int c);'; [P.W]::ShowWindow([IntPtr]${id},6) | Out-Null`);
}

// Politely ask ONE window to close (WM_CLOSE, like clicking its X). Never closes the whole
// process, never forces: the app can still prompt to save, and sibling windows survive.
function softCloseWindow(hwnd) {
  const id = Number(hwnd);
  if (!isWin || !Number.isInteger(id) || id <= 0) return;
  ps(`Add-Type -Name C -Namespace P -MemberDefinition '[DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h,uint m,IntPtr w,IntPtr l);'; [P.C]::PostMessage([IntPtr]${id},0x10,[IntPtr]::Zero,[IntPtr]::Zero) | Out-Null`);
}

module.exports = { startWatcher, stopWatcher, latestWindow, minimizeWindow, softCloseWindow, isWin };
