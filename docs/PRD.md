# PRD: Possession

| | |
|---|---|
| Status | MVP built. Windows verification and polish in progress |
| Event | Kiroween 2026, submission closes **Dec 4, 2026, 2:00 PM PT (11:00 PM Lagos)** |
| Audience for this doc | Humans and coding agents (Claude Code, Kiro, others). Read `AGENTS.md` first for working rules |
| Related | `.kiro/specs/possession/{requirements,design,tasks}.md`, `SUBMISSION.md` |

Legend used below: ✅ built and tested, 🟡 built but not yet verified on real Windows, ⬜ not built.

---

## 1. One-liner
A consensual focus tool that haunts your PC more and more the longer you drift, and retreats when you work.

## 2. Problem
People who sit down to work lose hours to distractions (videos, social media). Existing blockers either do nothing until you cross a hard line, or lock you out so completely that people uninstall them. There is no gentle, escalating, fun consequence that you opted into.

## 3. Goals
1. Make the cost of drifting **immediate, visible and escalating**, not binary.
2. Keep the user **in control at all times** (consent, kill switch, no destructive actions).
3. Be **demonstrable in under a minute** for judges (speed multiplier, manual feed).
4. Tie into **Kiro's workflow**: spec `tasks.md` progress drives the demon.
5. Win something at Kiroween: strong demo, honest and deep Kiro use, polished spooky UX.

## 4. Non-goals
- Not parental control or employee monitoring. Single user, local only, self-imposed.
- No cloud, accounts, analytics, or network calls. Nothing leaves the machine.
- No reading page content, keystrokes or screenshots. Only the foreground window's title and app name.
- No macOS/Linux takeover effects for v1 (the app launches there for demos only).
- No tab-level browser blocking in v1 (roadmap: browser extension).

## 5. Users
- **Primary:** students and developers who know what they should be doing and want a playful consequence.
- **Hackathon judges:** need to understand and see the whole idea in under 3 minutes.

## 6. Principles (non-negotiable)
1. **Consent first.** Dormant until the user signs a contract.
2. **Kill switch always works.** `Ctrl+Alt+Shift+Q` disarms instantly at any level, plus a Disarm button and tray entry.
3. **Escalation, not ambush.** Warnings before consequences.
4. **Friction, not walls.** Leaving early is possible via the exorcism (honest reason plus wait).
5. **Never destructive.** Never delete or modify files, hide the app, persist after quit, force-kill (`taskkill /F`), or close whole browsers.
6. **Playful, not punishing.** Tone is spooky and a little funny.

## 7. Core concept: the Possession ladder
`possession` is a number from 0 to 100. `level = floor(possession / 10)`.

| Level | % | Name | Effect | Status |
|---|---|---|---|---|
| 1 | 10 | Whispers | Notification whisper | 🟡 |
| 2 | 20 | Chill | Cold screen tint | ✅ |
| 3 | 30 | Flicker | Flicker and drifting ghosts | ✅ |
| 4 | 40 | Poltergeist | Vignette closes in | ✅ |
| 5 | 50 | Haunting | Cracks appear | ✅ |
| 6 | 60 | Shove | Distracting windows minimized | 🟡 |
| 7 | 70 | Curse | Distracting desktop apps asked to close (never whole browsers) | 🟡 |
| 8 | 80 | Lockdown | Only allowed apps survive (enforced from level 9 in code, see FR-9) | 🟡 |
| 9 | 90 | Possession | All non-allowed windows minimized, Focus Room opens | 🟡 |
| 10 | 100 | Full Possession | Full-screen splash for 5 s, then Focus Room continues | ✅ |

### Dynamics (tunable constants in `src/engine.js`)
- Distraction: `+100 / (rampMinutes * 60)` per second, times `speed`. Default `rampMinutes = 10`.
- Focus (allowed app): drains at `0.6x` the rise rate.
- Neutral: drains at `0.1x`. Idle over 120 s counts as neutral.
- Kiro task ticked: `-8` per newly ticked task. First read only sets the baseline.
- Exorcism: possession is capped at 30.

### Classification rules
- Match is case-insensitive against window title, app name and app path.
- A banned keyword wins, **except** when the window is a native (non-browser) app whose title also hits an allowed keyword (e.g. "netflix-clone - Visual Studio Code" is work).
- A **browser** title containing a banned keyword is always a distraction, even if it contains an allowed word ("learn code - YouTube").

## 8. Functional requirements
(IDs map to `.kiro/specs/possession/requirements.md`.)

| ID | Requirement | Status |
|---|---|---|
| FR-1 | Dormant on launch. No overlays, no window changes until the contract is signed | ✅ |
| FR-2 | Contract: goal, session minutes, ramp minutes, distractions, allowed list, optional Kiro `tasks.md` path. Persisted and prefilled next launch. Empty lists fall back to defaults | ✅ |
| FR-3 | Foreground window sampled once per second via one persistent PowerShell process (no native npm dependencies) | 🟡 |
| FR-4 | Possession dynamics and classification as in section 7 | ✅ |
| FR-5 | Overlay: transparent, click-through, always-on-top, one window per display; tint, vignette, cracks, ghosts, flicker, whispers, level badge | ✅ (single display tested headless) |
| FR-6 | Enforcement: minimize at 60+, soft close (WM_CLOSE to that one window, never the whole process) of non-browser distractions at 70+ (30 s cooldown per window), minimize everything not allowed at 90+. Skip shell windows (explorer, search, task manager, lock screen) and Possession's own windows | 🟡 |
| FR-7 | Focus Room as a full-screen shell at 90+ (taskbar, Disarm button; rendered and screenshotted, not run live): goal, time left, meter, allowed apps, Kiro progress, "I finished" and exorcism | ✅ |
| FR-8 | Exorcism: 30+ character reason AND 60 s wait, timed in the **main process**; then cap at 30 | ✅ |
| FR-9 | Kill switch hotkey, dashboard Disarm, tray Disarm. All destroy overlays and room and stop loops | ✅ (hotkey itself 🟡 on Windows) |
| FR-10 | Kiro integration: poll `tasks.md` every 2 s for `- [ ]`, `- [-]`, `- [x]`; ticked tasks push back; all done ends the contract | ✅ |
| FR-11 | Session ends automatically when the contract time is up | ✅ |
| FR-12 | Demo controls: speed 1x/10x/60x and "Feed the ghost +10%" | ✅ |
| FR-13 | **Gentle mode** (accessibility): disables flicker flashes, removes the splash pulse, lowers ghost count and tint strength. Also honors `prefers-reduced-motion`. Toggle in contract form, saved with the contract | ✅ |
| FR-14 | End-of-session summary: time on distraction vs focus, peak level, exorcisms, tasks ticked | 🟡 built, engine tested; dashboard card not visually verified |
| FR-15 | Sound: short royalty-free or synthesized (WebAudio) whisper and chime, with mute toggle | 🟡 built (dashboard plays cues, mute toggle); not heard on a real device |
| FR-16 | Settings persisted: gentle mode, mute, last contract | ⬜ P1 (contract persistence ✅) |

## 9. Non-functional requirements
- **Performance:** tick is 1 s. Idle CPU under 2% and memory under 250 MB with overlays open.
- **Safety:** every code path that touches another process or window must be reachable only at the levels in FR-6 and be idempotent (cooldowns).
- **Privacy:** local only, no telemetry, no network. Window titles are never written to disk. The log is in memory only (last 40 entries).
- **Security:** `contextIsolation: true`, preload bridge only, CSP `script-src 'self'`, no inline scripts, no `nodeIntegration`. Validate and clamp all IPC inputs in main.
- **Reliability:** if the PowerShell watcher dies, the app must not crash (classification falls back to neutral).
- **Accessibility:** Gentle mode (FR-13) is required before public release because flicker and flash effects can affect photosensitive users.
- **Portability:** Windows 10/11 for takeover effects. No native modules.

## 10. Architecture summary
```
PowerShell watcher (native.js) -> latest foreground window
main.js tick (1/s): classify -> engine.tick -> onLevelChange -> overlays / tray / notifications / room
                    enforce(): minimize / soft-close / lockout
                    pollTasks(): tasks.md -> engine.applyTaskProgress
IPC (preload bridge): state:get, contract:summon, contract:disarm, contract:finish,
                      debug:feed, debug:speed, tasks:pick, exorcism:begin, exorcism:complete
Main -> renderers: "state" broadcast every tick and on changes
```

State shape sent to renderers: `{ armed, contract, possession, level, levelName, whisper, cls, activeTitle, speed, kiro:{done,total}|null, log[], endsAt, splash, killSwitch, defaults }`.

| Path | Responsibility | Notes |
|---|---|---|
| `src/engine.js` | Pure logic | Unit-tested. No Electron or OS calls |
| `src/tasks.js` | `tasks.md` parser | Unit-tested |
| `src/native.js` | PowerShell watcher, minimize, soft close | Windows-only, no-op elsewhere |
| `src/main.js` | State, loops, enforcement, IPC, tray, hotkey | |
| `src/overlay.{html,js}` | Haunting layer | One per display |
| `src/index.{html}`, `src/dashboard.js` | Contract form and live dashboard | |
| `src/room.{html,js}` | Focus Room and exorcism | |
| `test/engine.test.js` | 15 tests, `npm test` | Must stay green |

## 11. Current state (as of this writing)
- ✅ 15/15 unit tests pass.
- ✅ Headless Electron smoke test (Linux, Xvfb): summon, level changes, splash, Focus Room at 90+, exorcism rejects short reason, disarm destroys everything. No renderer errors.
- ✅ **Verified live on real Windows (Dec 4, single display, by driving the real app over its IPC):** watcher output, minimize at level 6, polite one-window close at level 7, shell at level 9, disarm. Evidence: `docs/live-shell.png`.
- 🟡 **Still not verified on real Windows:** global hotkey, multi-monitor and DPI scaling, notifications.
- ✅ Gentle mode (FR-13), and overlay thresholds now match the ladder (vignette 40%, cracks 50%).
- ✅ `site/index.html`: landing page with a playable browser simulation (tested headless at levels 0-100, kill switch, play). Needs `REPO` and `YOUTUBE_ID` set, then Pages enabled.
- ✅ `.github/workflows/release.yml` (tag `v*` builds the Windows installer on a Release) and `pages.yml` (deploys `site/`). **Written but not yet run on GitHub.**
- ✅ Windows installer builds locally (`dist/Possession Setup 0.1.0.exe`, unsigned, default icon; needed `signAndEditExecutable: false` because Windows blocked symlinks without Developer Mode). Packaged app launches. The Setup.exe itself was not run.
- ✅ Dashboard restyled with a Halloween theme (screenshots checked in a plain Electron window). Installer rebuilt and run silently (`/S`) on the dev PC: installs per-user to `%LOCALAPPDATA%/Programs/possession` with a Start Menu shortcut, and the installed app launches and loads the UI.
- ✅ Hotkey `Ctrl+Alt+Shift+Q` verified in the installed app (summon, SendKeys, disarmed, overlays closed). Silent uninstall verified (files and shortcut removed, empty folder left, saved contract kept), then reinstalled. Only one display on the dev PC, so multi-monitor is still untested. Not tested: installer UI mode.
- ✅ App icon: ghost icon drawn in code (`scripts/make-icon.js`), used for the window, the installer and `Possession.exe` (embedded by `scripts/set-exe-icon.js`, which needs electron-builder's cached rcedit; skips if missing). Verified by extracting the icon from the installed exe on the dev PC. Taskbar and tray icons not eyeballed.
- ⬜ Demo video.

## 12. Work plan for tonight (agents)

### Parallel tracks and file ownership
Give each agent its own git branch or worktree. **An agent edits only the files it owns.**

| Track | Agent | Owns (may edit) | Must not touch |
|---|---|---|---|
| A. Safety and Windows hardening | Claude Code #1 | `src/main.js`, `src/native.js` | overlay and UI files |
| B. Gentle mode and visuals | Claude Code #2 | `src/overlay.*`, `src/index.html`, `src/dashboard.js` (FR-13 contract toggle), `src/room.*` | `src/main.js` except the 3 lines listed in B1 |
| C. Release pipeline | any agent | `.github/workflows/`, `package.json` build block | `src/` |
| D. Landing page | any web or design agent | `site/` (new folder) | everything else |
| E. Kiro-native work | **Kiro IDE (human-driven)** | `.kiro/**`, `test/**`, `src/engine.js`, `src/tasks.js` | |

### Tasks
| ID | Task | Definition of done | Owner |
|---|---|---|---|
| T0 | **Human:** run on real Windows, test YouTube at 60x, hotkey, 2 monitors | Written list of what failed | Human, first |
| A1 | Fix whatever T0 finds in `native.js` / `main.js` | Each failure reproduced then fixed, `npm test` green | Track A |
| A2 | Watcher resilience: restart PowerShell watcher if it exits while armed (max 3 retries, then neutral) | Unit-tested logic where possible; manual kill test | Track A |
| B1 | ✅ DONE. **FR-13 Gentle mode:** `gentleMode` boolean in contract (saved), passed in `publicState()` (3-line change in main), overlay disables flash, removes splash pulse, halves ghosts and tint alpha, honors `prefers-reduced-motion` | Toggle visible in contract form. Screenshot proof in both modes. No flash element animates in gentle mode | Track B |
| B2 | FR-14 end-of-session summary screen in dashboard | Shows the five numbers listed in FR-14. Needs engine counters: ask Track E | B then E |
| B3 | FR-15 sound via WebAudio (synthesized, no assets), mute toggle | Silent by default in gentle mode | Track B |
| C1 | ✅ WRITTEN, untested on GitHub. GitHub Actions: on tag `v*`, build Windows NSIS installer and attach to a Release | A tagged push produces a downloadable `.exe` | Track C |
| D1 | ✅ BUILT, needs publishing. Single-page site: hero, 20 s demo GIF or video embed, ladder table, download button, "you are always in control" section, spooky but readable | Deployed on GitHub Pages. This is the "working app URL" | Track D |
| E1 | In Kiro: tick spec tasks 5 and 6, add engine counters for FR-14 (time per class, peak level, exorcism count, tasks ticked) with tests first | `npm test` green, `tasks.md` updated by Kiro | Track E |
| E2 | In Kiro: add a second hook (for example update README ladder table when `engine.js` levels change) and one steering rule you actually exercise | Hook fires once in a recorded session | Track E |

### Order and timing (Lagos)
T0 now to 5:30 PM, then A/B/C/D in parallel until 7:30 PM, E1/E2 until 8:00 PM, record video 8:00-8:45 PM, submit by 9:30 PM.

## 13. Success metrics
- **Hackathon:** submission complete and valid (public repo, license, `/.kiro`, video under 3 min, write-up, app URL). Stretch: Best Demo or a category prize.
- **Product (post-hackathon):** a user completes a 90-minute session without disarming; median Possession peak under 60%; zero reports of being unable to exit.

## 14. Risks and open questions
| Risk | Mitigation |
|---|---|
| Windows-only paths untested | T0 first. Demo falls back to "Feed the ghost" if needed |
| Flicker effects and photosensitivity | FR-13 is P0 before any public share |
| Antivirus flags an unsigned installer | State "unsigned build" on the Release, give `npm install && npm start` fallback |
| Minimizing the wrong window (shell, IDE) | `SAFE_OWNERS` list. Extend after T0 |
| Judges see little Kiro depth | Track E done inside Kiro. Honest write-up |
| Multiple submissions per person may not be allowed | Read Rules tab before submitting |
| Which Kiroween category fits | Likely Costume Contest. Verify definition on Devpost |

Open questions: Is 8% per task the right push-back? Should level 8 enforce earlier than level 9 (currently the code enforces lockout from level 9)? Should the Focus Room be a HUD or full-screen at 100%?

## 15. Out of scope / later
Browser extension for tab-level blocking, macOS and Linux takeover, stats history, custom ladders, accountability partner, mobile companion.
