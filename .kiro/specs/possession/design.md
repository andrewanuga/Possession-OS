# Design: Possession

## Overview
An Electron app for Windows. Pure logic lives in `src/engine.js` and `src/tasks.js` and is unit-tested. Everything that touches the OS or the screen is in thin adapters.

```
 PowerShell watcher (native.js) --1/s--> latest foreground window
                                              |
 main.js tick() --classify--> engine.tick() --level change--> onLevelChange()
      |                                                           |
      |-- enforce(): minimize / soft-close / lockout              |-- notifications, tray color
      |-- pollTasks(): tasks.md -> engine.applyTaskProgress       |-- overlays (one per display)
      '-- IPC <-> dashboard, overlay, focus room                  '-- focus room at >= 90%
```

## Components
| File | Responsibility |
|---|---|
| `src/engine.js` | Levels, `classify`, `Possession` (tick, feed, exorcise, task progress), `validateExorcism` |
| `src/tasks.js` | Parse Kiro `tasks.md` checkboxes |
| `src/native.js` | Windows-only: persistent PowerShell foreground-window watcher, minimize by HWND, `taskkill` without `/F` |
| `src/main.js` | State, loop, enforcement, IPC, tray, kill-switch shortcut |
| `src/overlay.*` | Transparent, click-through, always-on-top haunting layer per display |
| `src/index.*` | Dashboard: contract form, live meter, ladder, log |
| `src/room.*` | Focus Room HUD and exorcism ritual |

## Key decisions
- **No native npm dependencies.** Foreground window comes from one persistent PowerShell process, so `npm install` cannot fail on a native build.
- **Allowed vs banned.** A native allowed app wins over a banned word in its title; a browser title that names a distraction always counts as a distraction.
- **Never kill browsers.** Whole browsers are only minimized, so users do not lose other tabs.
- **Friction, not walls.** The exorcism needs a real reason and a wait; the wait is timed in the main process.
- **Demo mode** (speed multiplier, "feed the ghost") is part of the product so the ladder can be shown quickly.

## Testing strategy
- Unit tests (`npm test`) cover levels, classification, ramp and drain, speed, Kiro progress, exorcism rules and the tasks parser.
- A headless smoke test drives summon, level changes, splash, focus room, exorcism validation and disarm.
- Windows-only adapters (`native.js`) must be checked by hand on a Windows machine.
