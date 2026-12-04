# Ready-to-paste agent prompts

Open one terminal or window per agent. Give each its own git worktree or branch (`git worktree add ../possession-a -b track-a`). Every prompt assumes the agent can read this repo. Tell the agent which prompt it is.

Before anything else: **a human runs the app on real Windows first (task T0 in `docs/PRD.md`)** and writes down what failed. Paste that list into Prompt 1.

---

## Prompt 1: Claude Code, Track A (Windows hardening)
```
You are Track A in the Possession project. Read AGENTS.md and docs/PRD.md first. You may edit only src/main.js and src/native.js (and tests).

I ran the app on real Windows. These things failed:
[PASTE YOUR T0 LIST HERE]

Plan first (plan mode), then for each failure: reproduce it from the code, fix it, keep `npm test` green. Then do task A2: restart the PowerShell watcher if it exits while armed (max 3 retries, then fall back to neutral). Do not weaken any safety rule in AGENTS.md. Do not add native npm dependencies. Commit per fix with message "A1: ..." or "A2: ...". At the end list what you verified and what still needs a human on Windows.
```

## Prompt 2: Claude Code, Track B (summary screen and sound)
```
You are Track B in the Possession project. Read AGENTS.md and docs/PRD.md first. FR-13 (gentle mode) is already done. Do FR-14 and FR-15.

FR-14: an end-of-session summary shown in the dashboard when a contract ends or is finished: time on distraction vs focus vs neutral, peak level, exorcisms performed, Kiro tasks ticked. The counters must live in src/engine.js (write tests first), but another agent owns engine.js, so ONLY add a new file src/stats.js with a pure class, plus tests in test/stats.test.js, and wire it with the smallest possible change in src/main.js (list the exact lines you touched). Show the summary in src/index.html and src/dashboard.js.

FR-15: short synthesized sounds with WebAudio only (no audio files, nothing copyrighted) for level-up whispers and the full-possession splash, in src/overlay.js. Respect gentle mode (silent) and add a mute toggle to the contract form.

Rules: AGENTS.md. Run `npm test` and `node --check` on every changed file. Commit as "B2: ..." and "B3: ...". Provide a screenshot or description of what you verified.
```

## Prompt 3: Kiro IDE (Track E, you drive it, this is the Kiro-depth work)
Paste into Kiro's chat, with the project open.
```
Open the spec in .kiro/specs/possession and continue it. Requirements 1-7 exist. Add a new requirement 8 "End-of-session stats": engine counters for seconds spent on distraction, focus and neutral, the peak level reached, the number of exorcisms and the number of Kiro tasks ticked, exposed as a plain object. Update design.md and tasks.md, then implement the tasks one at a time, tests first, following the steering files. Make sure the "Run engine tests on save" hook fires, and tell me what it reported.
```
Then in Kiro: create one more hook that you will really use (for example, when `src/engine.js` changes, update the ladder table in README.md) and add one more steering rule. Keep notes of what Kiro did well and badly for the write-up in SUBMISSION.md.

## Prompt 4: Any agent, review pass (read-only, run last)
```
You are a reviewer for the Possession project. Do not edit files. Read AGENTS.md and docs/PRD.md, then review src/main.js, src/native.js, src/preload.js and every renderer file for: (1) any way the haunting could fail to stop when the kill switch, Disarm button or tray Disarm is used; (2) any destructive action (deleting or editing user files, force-killing, closing whole browsers, hiding the app); (3) IPC inputs that are not validated or clamped in main; (4) CSP or contextIsolation weakening; (5) any network call or data written to disk besides the contract file; (6) flashing or pulsing visuals that ignore gentle mode. Report findings ranked by severity with file and line, and say which you could not verify without running on Windows.
```

## Prompt 5: Any web agent (optional landing page polish)
```
You own only the site/ folder in the Possession project. site/index.html is a single self-contained page with a playable simulation. Improve it without adding any external dependency or breaking the simulation: tighten the copy, make sure it is fully usable on a phone, add an Open Graph title and description, and add keyboard and screen-reader polish. Keep the REPO and YOUTUBE_ID constants at the top of the script. Do not add tracking or external fonts. Test by opening the page and checking each ladder step, Play, Exorcise and Kill switch, with gentle mode on and off.
```
