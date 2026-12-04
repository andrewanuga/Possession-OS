# AGENTS.md: working rules for coding agents

Read `docs/PRD.md` first. It defines the product, the file ownership per track, and the task list. Stay inside the files your track owns.

## Commands
- Install: `npm install`
- Run: `npm start` (Windows for takeover effects; other OSes run for demos only)
- Test: `npm test` (must stay green; 15 tests today)
- Installer: `npm run dist`

## Rules
1. **Safety is not negotiable.** Never add code that deletes or edits user files, hides the app, persists after quit, force-kills processes (`taskkill /F`), or closes whole browsers. The kill switch (`Ctrl+Alt+Shift+Q`), Disarm button and tray Disarm must keep working at every level. If a change touches enforcement, say so in the commit message.
2. **No native npm dependencies.** OS access goes through `src/native.js` (PowerShell and built-in Windows tools only).
3. **Keep logic pure.** Put behavior in `src/engine.js` or `src/tasks.js` with a test written first. Keep Electron and OS calls out of them.
4. **Renderer security.** `contextIsolation: true`, preload bridge only, CSP `script-src 'self'`, no inline scripts, no `nodeIntegration`. Validate and clamp every IPC input in `src/main.js`.
5. **Privacy.** No network calls, no telemetry, no writing window titles to disk.
6. **Accessibility.** Any new flashing, pulsing or strobing visual must respect Gentle mode (FR-13).
7. **No copyrighted assets.** Synthesize audio, draw visuals in code. Nothing third-party that needs a license.
8. **Do not weaken or delete tests** to make them pass. If a requirement changed, change the requirement and the test together.
9. **Small commits** on your own branch or worktree, one task per commit, message starts with the task ID (e.g. `B1: gentle mode`).
10. **Be honest in docs.** In `SUBMISSION.md` and the README, only claim what was actually done and by what tool.

## Definition of done (every task)
- `npm test` passes.
- `node --check` passes on every changed `.js` file.
- If UI changed: a screenshot or short description of what was verified, and whether it was verified on Windows.
- `PRD.md` status marker for the requirement updated (✅ / 🟡 / ⬜).

## Known unverified areas (be careful and say so when touching them)
PowerShell foreground-window watcher output, `ShowWindow` minimize, `taskkill` soft close, global hotkey, multi-monitor and DPI scaling on real Windows.
