# Brief: git history and first push for Possession

Hand this file to Antigravity. The owner pushes to: `https://github.com/andrewanuga/Possession-OS.git` (branch `main`).

## Rules (read first)
- **Honest history.** Make real commits that group the files that already exist, by feature. Do **not** backdate commits, fake authors or timestamps, add empty commits, or split files into trivial changes only to raise the count. Judges read the history, and `AGENTS.md` rule 10 says to be honest about what was done and by what tool.
- **Target: 30 meaningful commits.** Every one must be a real, separate change (a different file or a different feature part). Never pad. 300 commits is not the goal.
- Follow `AGENTS.md`: one task per commit, and the message starts with the task ID (for example `B1: gentle mode`). If a commit touches enforcement (`src/main.js` or `src/native.js`), say so in the message.
- Run `npm test` and `node --check` on changed `.js` files before the last commit. The suite should show 15 passing tests.
- **Do not push.** Create the commits locally. The owner runs `git push`.

## Before the first commit: safety checks
1. `git init -b main` in the project root, then `git remote add origin https://github.com/andrewanuga/Possession-OS.git`.
2. `.gitignore` already has `node_modules/`, `dist/` and `*.log`. Add `.env`, `*.exe`, `Thumbs.db`, `.DS_Store`. **Never commit** `dist/` (it holds the 78 MB installer, which goes on a GitHub Release), `node_modules/`, or any secrets.
3. Run `git status` and a quick search for secrets (`password`, `token`, `api_key`, `.env`). Also confirm no personal email address or machine paths are in tracked files. Report anything found to the owner instead of committing it.
4. `CLAUDE.md` is the Claude Code project file and `.kiro/` is the Kiro workspace. **Keep both**: the hackathon requires `/.kiro` to be visible.
5. There is a stray `PRD.md` in the root as well as `docs/PRD.md`. Ask the owner which one to keep before committing; do not delete either.

## Suggested commit order
Group exactly the files that exist. Adjust names, not the idea.

| # | Message | Files |
|---|---|---|
| 1 | `T0: project scaffold, license, gitignore` | `package.json`, `package-lock.json`, `LICENSE`, `.gitignore` |
| 2 | `T0: agent working rules and Claude Code notes` | `AGENTS.md`, `CLAUDE.md` |
| 3 | `T0: product requirements doc` | `docs/PRD.md` (and root `PRD.md` if kept) |
| 4 | `E0: Kiro steering rules` | `.kiro/steering/` |
| 5 | `E0: Kiro spec (requirements, design, tasks)` | `.kiro/specs/possession/` |
| 6 | `E0: Kiro hook that runs engine tests` | `.kiro/hooks/` |
| 7 | `FR-4: possession engine and classification` | `src/engine.js` |
| 8 | `FR-4: engine unit tests` | `test/engine.test.js` (the first 12 tests) |
| 9 | `FR-10: Kiro tasks.md parser` | `src/tasks.js` |
| 10 | `FR-3: Windows watcher, minimize, soft close (enforcement)` | `src/native.js` |
| 11 | `FR-1/9/11: main process, contract lifecycle, kill switch, tray (enforcement)` | `src/main.js`, `src/preload.js` |
| 12 | `FR-5: click-through haunting overlay` | `src/overlay.html`, `src/overlay.js` |
| 13 | `FR-2: contract form and live dashboard` | `src/index.html`, `src/dashboard.js` |
| 14 | `FR-7/8: Focus Room and exorcism` | `src/room.html`, `src/room.js` |
| 15 | `assets: tray ghost icons` | `assets/` |
| 16 | `FR-13: Gentle mode` | the gentle-mode parts, if they can be separated cleanly; otherwise fold into 12 to 14 |
| 17 | `FR-14: engine counters for the end-of-session summary` | engine `summary()`/stats in `src/engine.js` and the 2 summary tests in `test/engine.test.js` |
| 18 | `FR-14: end-of-session summary card on the dashboard` | summary state in `src/main.js`, summary card in `src/index.html` and `src/dashboard.js` |
| 19 | `FR-15: synthesized WebAudio cues` | `src/sound.js` and the `soundFor` test in `test/engine.test.js` |
| 20 | `FR-15: sound wiring and mute toggle` | sound wiring in `src/dashboard.js` and `src/index.html` |
| 21 | `A1: close one window instead of the whole process, protect terminal hosts (enforcement)` | `softCloseWindow` in `src/native.js`, `SAFE_OWNERS` in `src/main.js` |
| 22 | `B4: full-screen shell mode at level 9+` | shell parts of `src/room.html`, `src/room.js`, `src/main.js` |
| 23 | `T0: Windows takeover check script` | `scripts/verify-takeover.js` |
| 24 | `T0: live-run and shell screenshots` | `docs/live-shell.png`, `docs/shell-preview.png` |
| 25 | `C1: release workflow for the Windows installer` | `.github/workflows/release.yml`, the `build` block in `package.json` |
| 26 | `C1: installer builds without code-signing step` | the `signAndEditExecutable: false` line |
| 27 | `D1: landing page with playable demo` | `site/index.html` |
| 28 | `D1: GitHub Pages workflow` | `.github/workflows/pages.yml` |
| 29 | `docs: download page and commit briefs` | `docs/DOWNLOAD_PAGE_BRIEF.md`, `docs/COMMITS.md` |
| 30 | `docs: README and submission write-up` | `README.md`, `SUBMISSION.md` |

If the files cannot be separated cleanly (for example features mixed in one file), commit them together under the nearest honest message instead of rewriting code. Later, real work (installer, site, fixes) should be new commits on top.

## After the commits
- Run `git log --oneline` and send the owner the list.
- Tell the owner to run: `git push -u origin main`
- Installer: **do not commit it.** After pushing, the owner creates a GitHub Release (or pushes a tag like `v0.1.0`, which triggers `release.yml`) and attaches `Possession Setup 0.1.0.exe`. The tag workflow has never run on GitHub, so it may need fixes.
- Enable GitHub Pages (Settings, Pages, Source: GitHub Actions) so `site/` is served.
- Keep `SUBMISSION.md` and the README honest: only claim what was actually done, and say the installer is unsigned and Windows-only.

## Done when
- `git log` shows 30 clear commits starting with task IDs, with no fabricated dates or authors.
- `npm test` passes and the working tree is clean.
- No `dist/`, `node_modules/`, secrets or personal data are tracked.
