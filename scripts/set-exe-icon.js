'use strict';
// electron-builder afterPack hook: puts assets/icon.ico into Possession.exe.
// Needed because the build runs with signAndEditExecutable=false (Windows without Developer Mode
// cannot extract electron-builder's winCodeSign archive), which also skips the icon edit.
// Uses rcedit from electron-builder's own cache. If none is found it logs and skips.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function findRcedit() {
  const base = path.join(process.env.LOCALAPPDATA || '', 'electron-builder', 'Cache', 'winCodeSign');
  try {
    for (const d of fs.readdirSync(base)) {
      const p = path.join(base, d, 'rcedit-x64.exe');
      if (fs.existsSync(p)) return p;
    }
  } catch (e) { /* no cache */ }
  return null;
}

exports.default = async function afterPack(context) {
  if (process.platform !== 'win32') return;
  const exe = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.exe`);
  const ico = path.join(context.packager.projectDir, 'assets', 'icon.ico');
  const rcedit = findRcedit();
  if (!rcedit || !fs.existsSync(exe) || !fs.existsSync(ico)) {
    console.log('  • set-exe-icon: skipped (rcedit, exe or icon not found)');
    return;
  }
  execFileSync(rcedit, [exe, '--set-icon', ico]);
  console.log('  • set-exe-icon: embedded assets/icon.ico into', path.basename(exe));
};
