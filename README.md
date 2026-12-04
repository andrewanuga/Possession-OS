# Possession

> Sign a contract. Drift, and your PC slowly gets possessed. Work, and the spirit retreats.

A consensual focus tool for Windows, built for Kiroween. While you are on distractions (YouTube, Netflix, social media, anything you list), a possession meter climbs from 0 to 100% and your PC is haunted in escalating steps. Time in your allowed apps pushes the spirit back. If you use Kiro, every task you tick in your spec's `tasks.md` pushes it back too.

## Install (Windows 10 or 11)
Download `Possession Setup 0.1.0.exe` from the [latest GitHub Release](https://github.com/andrewanuga/Possession-OS/releases/latest) and run it. The build is **unsigned**, so Windows SmartScreen may warn you: choose *More info*, then *Run anyway*. It installs for your user and can be removed from Windows Settings > Apps.

## Run it from source (Windows)

```
npm install
npm start
```

Run the tests with `npm test`. Build an installer with `npm run dist`.

## The ladder

| % | Effect |
|---|---|
| 10 | Whisper notification |
| 20 | Cold screen tint |
| 30 | Flicker and drifting ghosts |
| 40 | Vignette closes in |
| 50 | Cracks appear |
| 60 | Distracting windows are minimized |
| 70 | Distracting desktop apps are asked to close (browsers are only minimized) |
| 80 | Only allowed apps survive |
| 90 | Everything not allowed is minimized, the Focus Room opens |
| 100 | Full-screen "Full Possession" splash |

Live site and download page: https://possession-os.vercel.app/ (download: https://possession-os.vercel.app/download/).

## Try it without installing
The `site/` folder is a landing page with a playable browser simulation of the ladder. Open `site/index.html` locally or deploy it with GitHub Pages (`.github/workflows/pages.yml`).

## You are always in control
- Nothing runs until you press **Summon the spirit**.
- **Ctrl+Alt+Shift+Q** disarms everything instantly, at any level. There is also a Disarm button and a tray entry.
- It never deletes files, never hides, never force-kills, and stops when you quit.
- **Gentle mode** (checkbox in the contract) turns off flashing and pulsing, shows fewer ghosts and a softer tint. It switches on automatically if the OS asks for reduced motion.
- To leave early in the Focus Room you perform an **exorcism**: a 30+ character honest reason and a 60-second wait. Possession then drops to 30%.

## 60-second demo script
1. Open Possession, type a goal, press **Summon the spirit**.
2. In the dashboard set **Demo speed** to 60x, then open a YouTube tab. Watch it climb through the ladder.
3. Or press **Feed the ghost +10%** to step through the levels.
4. At 90% the Focus Room opens. At 100% the splash fires.
5. Tick a task in a Kiro `tasks.md` (set its path in the contract) and watch the demon retreat.
6. Press Ctrl+Alt+Shift+Q to end it.

## How it was built
Specs, steering and a test hook live in `.kiro/`. See `.kiro/specs/possession/` for requirements, design and tasks.

## Known limits
- Possession is a desktop app that sits on top of Windows. It is not a bootable operating system.
- Tested on one Windows 11 PC with one display: window detection, minimize (60%), polite single-window close (70%), the full-screen Focus Room shell (90%), Disarm, the kill-switch hotkey, install and uninstall. Multiple monitors, display scaling and system notifications are not verified.
- Takeover effects are Windows-only. On other systems the app runs for demos (use "Feed the ghost").
- Browsers are minimized, not closed per tab. A browser-extension companion is on the roadmap.
- The app does not read page content, only the foreground window's title and app name, and nothing leaves the machine.
