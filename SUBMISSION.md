# Kiroween 2026 submission pack: Possession

Deadline: Dec 4, 2026, 2:00 PM Pacific = **11:00 PM Lagos**. Aim to submit by 9:30 PM Lagos.
Fill every [BRACKET] with what is actually true before pasting. Do not claim Kiro did anything it did not do.

---

## 1. Checklist (in order)

| # | Task | Target (Lagos) |
|---|---|---|
| 1 | Run on real Windows (`npm install`, `npm start`), test with a real YouTube tab at 60x speed. Fix anything broken | 5:30 PM |
| 2 | Open the folder in Kiro. Do real work there: finish at least one unchecked task in `tasks.md`, add a hook or steering rule you actually use | 6:30 PM |
| 3 | Create PUBLIC GitHub repo, push everything. Confirm `/.kiro` is in the repo and NOT in `.gitignore`. Confirm GitHub's About box shows the MIT license | 7:00 PM |
| 4 | Release: `git tag v0.1.0 && git push origin v0.1.0`. The workflow in `.github/workflows/release.yml` builds the installer on a GitHub Release (or run `npm run dist` yourself and upload). That Release URL is a "working app" link | 7:30 PM |
| 4b | Landing page: in `site/index.html` set `REPO` (`owner/repo`) and later `YOUTUBE_ID`. In the repo go to Settings > Pages > Source = GitHub Actions. Push to `main`. The Pages URL (with the playable demo) is your best "working app" link for judges who will not install | 7:45 PM |
| 5 | Record the demo on Windows (script below), under 3 minutes, upload to YouTube as PUBLIC, no copyrighted music | 8:30 PM |
| 6 | Fill the Devpost form: description, Kiro write-up, category, links | 9:15 PM |
| 7 | Read the Rules tab for: multiple submissions per person, student eligibility, blog prize rules | before submitting |
| 8 | SUBMIT | by 9:30 PM |

Category: pick the one whose definition on Devpost best matches a haunted, spooky-UI app (most likely **Costume Contest**; verify the wording).

---

## 2. Devpost description (paste and edit)

**Possession: a focus app that haunts your PC when you drift.**

Most focus apps either nag you or lock you out. Possession turns self-control into a game you opt into. You sign a contract: your goal, your distractions, and the apps that count as real work. From then on, a possession meter climbs from 0 to 100% while you spend time on distractions, and falls while you work.

Each step of the ladder is a bigger takeover of your PC:
10% a whisper, 20% a cold tint, 30% flicker and ghosts, 40% a closing vignette, 50% cracks across the screen, 60% distracting windows are shoved away, 70% distracting desktop apps are asked to close, 80% only allowed apps survive, 90% the Focus Room opens, 100% full possession.

You stay in control. Nothing runs until you sign. Ctrl+Alt+Shift+Q ends everything instantly. It never deletes files, never hides, never force-kills, and never closes whole browsers. To leave early you perform an exorcism: an honest written reason and a 60-second wait.

**Built for Kiro users:** point Possession at your spec's `tasks.md`. Every task you tick pushes the demon back 8%, and when every task is done the contract ends. Shipping is how you win.

**Who it is for:** students and developers who know what they should be doing and need the consequence to be immediate, visible and a little bit fun. [Add one honest sentence about who you built it for and why.]

**Tech:** Electron, plain JavaScript, no native dependencies. A persistent PowerShell watcher reads the foreground window; pure-logic engine with unit tests; transparent click-through overlays on every display.

---

## 3. "How we used Kiro" write-up (EDIT TO MATCH REALITY)

**Specs.** [Describe what you actually did, for example: "We wrote requirements in EARS format, then design and a task list in `.kiro/specs/possession/`. We used Kiro to implement tasks X, Y, Z."]

**Steering.** `.kiro/steering/product.md` encodes our consent-first rules (never hide, never force-kill, never delete files, kill switch always works). `.kiro/steering/tech.md` keeps the stack dependency-free and requires tests for engine changes. [Say whether Kiro followed them, and one example where it did or did not.]

**Hooks.** `.kiro/hooks/run-engine-tests.kiro.hook` runs the test suite whenever the engine, the tasks parser or the tests change. [Say what it caught, if anything.]

**Spec-driven by design.** Possession itself reads Kiro's `tasks.md`, so the product closes the loop with the workflow that built it.

**What Kiro did NOT do.** [Be specific and honest, for example: "The first scaffold of the Electron app was drafted with another AI assistant and imported into Kiro; Kiro was used for ..."] Judges value specifics over claims.

**Biggest lesson.** [One sentence from tonight, for example about writing the spec first or about hooks.]

---

## 4. Demo video script (target 2:30, screen-record on Windows)

| Time | Show | Say |
|---|---|---|
| 0:00-0:15 | Dark dashboard, the title | "We all know the feeling: you sit down to work and an hour later you are watching videos. Possession fixes that by haunting your PC." |
| 0:15-0:40 | Fill the contract: goal, distractions, allowed apps. Press Summon | "You sign a contract first. Nothing happens until you do. And Ctrl+Alt+Shift+Q ends it at any time." |
| 0:40-1:30 | Set 60x. Open a YouTube tab. Cut through the ladder: whisper toast, tint, flicker and ghosts, cracks, YouTube minimizes | "Every minute you drift, possession climbs. Watch what happens: whispers, then the screen turns cold, then ghosts, then cracks. At 60% the distraction is shoved away." |
| 1:30-1:55 | 90%: the Focus Room opens. 100%: the Full Possession splash | "At 90% your PC is only yours for work. At 100%, full possession." |
| 1:55-2:15 | Exorcism: type a reason, show the countdown | "Leaving early takes honesty: a written reason and a 60-second wait." |
| 2:15-2:40 | In Kiro, tick a task in `tasks.md`. Cut back to the meter dropping. Show `.kiro/` | "And if you build with Kiro, every task you tick pushes the demon back. Specs, steering and hooks built this; Possession closes the loop." |
| 2:40-2:55 | Press the kill switch. Title card with the repo link | "You are always in control. Possession: work, or be haunted." |

Tips: record at 1080p, mic close, no music unless it is royalty-free. Do one dry run first. If a Windows effect misbehaves on camera, use "Feed the ghost +10%" for the ladder and say so honestly.

---

## 5. Risks to check before you submit
- Tested on real Windows 11 with a single display: foreground-window watcher, minimize, polite single-window close, the Focus Room shell, Disarm, the Ctrl+Alt+Shift+Q hotkey, silent install and uninstall of the unsigned installer. Tools used: the real app driven over its debug port, plus Windows PowerShell.
- Multiple monitors, display scaling and system notifications are untested. Say so if asked.
- Possession is a desktop app on top of Windows, not a bootable operating system. Do not claim otherwise.
- Section 3 (How we used Kiro) still has placeholders: only the owner can say what Kiro actually did. Fill it in honestly before submitting.
- Antivirus may flag an unsigned installer. Mention "unsigned build" on the Release page and offer `npm install && npm start` as the fallback.
