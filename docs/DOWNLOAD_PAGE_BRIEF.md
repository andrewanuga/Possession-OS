# Brief: Possession website (landing page + /download), plain HTML

Hand this file to Antigravity or Gemini. Work only in the `site/` folder.

## Goal
A two-page static website so people can learn what Possession is and **download the Windows installer**. Tone: spooky, confident, a little funny. Core message: **"We are coming to take over your PC."**

## Hard rules
- **Plain HTML, CSS and a little vanilla JavaScript.** No Next.js, React, Vue, Tailwind build, npm packages or build step. It must work by opening the files or on GitHub Pages.
- Two pages: `site/index.html` (landing) at `/`, and `site/download/index.html` at `/download/`. Every "Download" button on the landing page goes to `/download/` (use a relative link: `download/`).
- No third-party copyrighted assets. Draw visuals with CSS/SVG/canvas, synthesize any sound. If using Google Fonts is not wanted, fall back to Georgia and system fonts (see tokens).
- No trackers, analytics or cookie banners.
- Honest claims only. See "Truth rules" below.
- Respect `prefers-reduced-motion` and keep a visible **Gentle mode** toggle: no flashing, no strobing, fewer ghosts and softer effects. Never flash more than 3 times per second.
- Keyboard accessible, visible focus rings, text contrast at least AA on the dark background, one `<h1>` per page, alt text, mobile responsive (test 375 px and 1280 px).

## Existing work to reuse
`site/index.html` already exists: hero, a **playable browser simulation of the possession ladder (levels 0 to 100, kill switch, Gentle toggle)**, ladder table, "you are always in control" section, video slot. Keep and reuse its simulation and copy. Restyle it to the look below, and replace its "Get it" section with a link to `/download/`.
It has two placeholders in its script: `REPO` (already set to `andrewanuga/Possession-OS`, keep it) and `YOUTUBE_ID` (still unset, leave as a marked constant, never invent a value).

## Visual style (match the user's other project, GitNecromancer)
Look at `../GitNecromancer` (`src/app/globals.css`, `src/ui/LandingPage`) for the feel: crypt-dark, gothic headings, violet glow, crimson accents, drifting spooky decor.

Design tokens (copy these as CSS custom properties):
```
--bg-crypt:#06050a; --bg-panel:#0b0a10; --bg-slate:#12111a; --bg-elevated:#191824;
--border-stone:rgba(255,255,255,.10); --border-subtle:rgba(255,255,255,.065);
--text-primary:#f1eff7; --text-secondary:#9c97ad; --text-muted:#6c677f;
--accent-violet:#8b5cf6; --accent-teal:#2dd4bf; --accent-crimson:#f43f5e; --accent-gold:#d4af37;
--font-gothic:"Cinzel", Georgia, serif; --font-sans:"Inter", system-ui, sans-serif; --font-mono:"JetBrains Mono", ui-monospace, monospace;
```
- Headings in the gothic serif; body in the sans; code in mono.
- Dark background with a soft crimson/violet radial glow behind the hero. Subtle gothic scrollbar (violet thumb).
- Ambient decor in CSS/SVG only: slow drifting ghosts or spores, a flickering lantern or candle, a faint vignette. All of it stops under reduced motion and in Gentle mode.
- Buttons: primary is a violet to crimson gradient; ghost buttons have a thin stone border.

## Page 1: Landing `/`
1. **Hero:** big gothic title "Possession". Tagline: "Drift, and your PC gets haunted. Work, and the spirit retreats." Secondary line: "We are coming to take over your PC." Primary button **Download for Windows** (goes to `download/`) and a ghost button "Try the demo" (scrolls to the simulation).
2. **How it works (3 steps):** Sign the contract (goal, session length, what counts as distraction), Drift and it escalates, Work and it retreats.
3. **The ladder:** the 10 levels as a visual staircase. Whispers 10%, Chill 20%, Flicker 30%, Poltergeist 40%, Haunting 50%, Shove 60% (distractions minimized), Curse 70% (desktop distractions politely closed), Lockdown 80%, Possession 90% (only allowed apps, full-screen Focus Room shell), Full Possession 100%.
4. **Playable demo:** the existing simulation, restyled.
5. **"You are always in control":** you opt in by signing; kill switch `Ctrl+Alt+Shift+Q`, Disarm button and tray Disarm always work; exorcism lets you leave early after an honest reason and a wait; it never deletes files, never force-kills programs, never closes whole browsers; everything stays on your PC.
6. **Video slot** (YouTube embed when `YOUTUBE_ID` is set, otherwise "Demo video coming soon").
7. **Closing call to action:** "Let it in." with the Download button.
8. Footer: MIT licensed, built for Kiroween 2026, source link (from `REPO`).

## Page 2: Download `/download/`
Same header, footer, theme, and Gentle toggle as the landing page. Content:
1. **Headline:** "Let it in." Sub-line: "Windows 10 or 11."
2. **Big Download button** for `Possession Setup 0.1.0.exe`, about 78 MB.
   - Link target, in order of preference: `https://github.com/<REPO>/releases/latest` once `REPO` is set; until then use the relative link `../downloads/Possession-Setup.exe` (the owner will copy the installer to `site/downloads/`; do not copy or build it yourself).
   - Show file name, version, size, "Windows x64", and a "Verify before running" note. If a SHA-256 is provided later, show it with a copy button; do not make one up.
3. **Install steps (numbered):**
   1. Download and double-click `Possession Setup 0.1.0.exe`.
   2. Windows SmartScreen may say "Windows protected your PC" because this build is **unsigned**. Click **More info**, then **Run anyway**.
   3. Possession installs for your user account and starts in the tray (ghost icon).
   4. Open it, write your goal, pick your distractions and allowed apps, press **Summon the spirit**.
   5. To stop at any time: press `Ctrl+Alt+Shift+Q`, or use Disarm in the window or the tray. To remove it: Windows Settings, Apps, Possession, Uninstall.
4. **Requirements:** Windows 10 or 11 for the takeover effects. Other systems are not supported.
5. **Not a bootable OS:** one short, honest box: "Possession is a desktop app that sits on top of Windows and takes over your windows. It is not a bootable operating system."
6. **Run from source** (collapsible): `npm install` then `npm start`.
7. **Trust box:** no network calls, no telemetry, window titles never saved to disk, source is public and MIT licensed.
8. **Gentle mode note:** recommended if you are sensitive to flashing lights.

## Truth rules (do not break)
- Do not say it is a bootable operating system, signed, or on the Microsoft Store. The Microsoft Store is **not** part of this task: it needs a developer account, MSIX packaging and a review, which will not be done before the deadline. Do not add a Store badge.
- Do not claim multi-monitor, notifications or the global hotkey are fully verified on every setup. Verified so far (single display, Windows): window detection, minimize at level 6, polite one-window close at level 7, Focus Room shell at level 9, Disarm.
- Do not invent testimonials, download counts, ratings or version numbers.

## Done when
- `site/index.html` and `site/download/index.html` open with no console errors and no external requests other than the optional YouTube embed.
- All landing-page download buttons go to `download/`; the download page has working install steps and a clearly marked link placeholder.
- Looks right at 375 px and 1280 px, works by keyboard, and Gentle mode and reduced motion stop all animation.
- Give the owner a short list of the 3 things still to set: `REPO`, `YOUTUBE_ID`, and copying the installer to `site/downloads/` (or publishing a GitHub Release).
