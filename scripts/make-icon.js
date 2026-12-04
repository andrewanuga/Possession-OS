'use strict';
// Draws the Possession ghost icon in code (no third-party assets) and writes
// assets/icon.png (256 px) and assets/icon.ico (16, 32, 48, 64, 256 px).
// Run: npx electron scripts/make-icon.js
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#3b1450"/><stop offset="1" stop-color="#0b0a10"/></radialGradient>
    <radialGradient id="glow" cx="50%" cy="55%" r="50%"><stop offset="0" stop-color="#f43f5e" stop-opacity=".55"/><stop offset="1" stop-color="#f43f5e" stop-opacity="0"/></radialGradient>
    <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfc6ff"/></linearGradient>
  </defs>
  <rect width="256" height="256" rx="52" fill="url(#bg)"/>
  <rect width="256" height="256" rx="52" fill="url(#glow)"/>
  <rect x="3" y="3" width="250" height="250" rx="50" fill="none" stroke="#8b5cf6" stroke-opacity=".55" stroke-width="3"/>
  <path fill="url(#body)" d="M128 36c-38 0-62 30-62 68v100l22-18 20 18 20-18 20 18 20-18 22 18V104c0-38-24-68-62-68z"/>
  <ellipse cx="106" cy="108" rx="11" ry="15" fill="#0b0a10"/>
  <ellipse cx="150" cy="108" rx="11" ry="15" fill="#0b0a10"/>
  <ellipse cx="128" cy="150" rx="10" ry="14" fill="#0b0a10"/>
  <circle cx="110" cy="103" r="3.5" fill="#f43f5e"/><circle cx="154" cy="103" r="3.5" fill="#f43f5e"/>
</svg>`;

function ico(pngs) { // pngs: [{ size, buf }]
  const head = Buffer.alloc(6); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let offset = 6 + pngs.length * 16;
  const entries = pngs.map(({ size, buf }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(buf.length, 8); e.writeUInt32LE(offset, 12);
    offset += buf.length; return e;
  });
  return Buffer.concat([head, ...entries, ...pngs.map((p) => p.buf)]);
}

app.whenReady().then(async () => {
  const w = new BrowserWindow({ width: 256, height: 256, useContentSize: true, show: true, frame: false, transparent: true,
    webPreferences: { offscreen: false } });
  await w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(`<body style="margin:0;background:transparent">${SVG}</body>`));
  await new Promise((r) => setTimeout(r, 800));
  const full = (await w.webContents.capturePage()).resize({ width: 256, height: 256, quality: 'best' });
  const out = path.join(__dirname, '..', 'assets');
  fs.writeFileSync(path.join(out, 'icon.png'), full.toPNG());
  const sizes = [16, 32, 48, 64, 256];
  const pngs = sizes.map((size) => ({ size, buf: full.resize({ width: size, height: size, quality: 'best' }).toPNG() }));
  fs.writeFileSync(path.join(out, 'icon.ico'), ico(pngs));
  console.log('wrote assets/icon.png and assets/icon.ico');
  app.quit();
});
