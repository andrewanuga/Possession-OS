# Requirements: Possession

A consensual focus tool. The user signs a contract (goal, distractions, allowed work). While they drift into distractions, a "possession" meter climbs from 0 to 100% and the PC is progressively haunted. Focused work pushes the spirit back.

## Requirement 1: Sign a contract before anything happens

**User story:** As a user, I want to define my goal, distractions and allowed work up front, so that Possession only acts on what I agreed to.

#### Acceptance criteria
1. WHEN the app starts THEN the system SHALL be dormant and SHALL NOT alter any window or show any overlay.
2. WHEN the user presses "Summon the spirit" THEN the system SHALL store the contract (goal, session length, ramp minutes, distractions, allowed list, optional Kiro tasks path) and arm the haunting.
3. IF the distraction or allowed list is empty THEN the system SHALL fall back to sensible defaults.

## Requirement 2: Possession percentage reflects behavior

**User story:** As a user, I want my possession level to rise when I drift and fall when I work, so that the consequence matches my behavior.

#### Acceptance criteria
1. WHEN the foreground window matches a distraction keyword THEN possession SHALL rise so that the configured ramp minutes of pure distraction reach 100%.
2. WHEN the foreground window matches an allowed keyword THEN possession SHALL fall, more slowly than it rises.
3. WHEN the user is idle for more than 120 seconds THEN the system SHALL treat the time as neutral.
4. WHEN a browser window title names a distraction THEN it SHALL count as a distraction even if the title also contains an allowed word.
5. Possession SHALL stay within 0 and 100.

## Requirement 3: A ladder of takeover effects

**User story:** As a user, I want the haunting to escalate in clear steps, so that I get warnings before real consequences.

#### Acceptance criteria
1. At 10% the system SHALL show a notification whisper.
2. From 20% the system SHALL tint the screen; from 30% it SHALL add flicker and ghosts; from 40% a vignette; from 50% cracks.
3. From 60% the system SHALL minimize distracting windows.
4. From 70% the system SHALL politely ask distracting desktop apps (never whole browsers) to close.
5. From 90% the system SHALL minimize every window that is not on the allowed list and SHALL open the Focus Room.
6. At 100% the system SHALL show a full-screen "Full Possession" splash.

## Requirement 4: The user always stays in control

**User story:** As a user, I want an instant way out, so that I never feel trapped by my own tool.

#### Acceptance criteria
1. WHILE armed, pressing Ctrl+Alt+Shift+Q SHALL disarm everything immediately.
2. The system SHALL provide a Disarm button and a tray menu entry.
3. The system SHALL NOT delete files, hide itself, persist after quit, or force-kill processes.
4. WHEN the user performs an exorcism (30+ character reason and a 60-second wait, verified in the main process) THEN possession SHALL drop to at most 30%.
5. WHEN the session length ends THEN the system SHALL disarm.

## Requirement 5: Kiro tasks drive the demon

**User story:** As a developer using Kiro, I want my spec's `tasks.md` progress to push the spirit back, so that shipping tasks is the way to win.

#### Acceptance criteria
1. WHEN a tasks path is set THEN the system SHALL read `- [ ]`, `- [-]` and `- [x]` checkboxes every 2 seconds.
2. WHEN more tasks are ticked than at the last read THEN possession SHALL drop by 8% per newly ticked task.
3. WHEN every task is ticked THEN the system SHALL end the contract as fulfilled.

## Requirement 7: Gentle mode

**User story:** As a user sensitive to flashing or motion, I want a gentle mode, so that the haunting never strobes or pulses.

#### Acceptance criteria
1. WHEN gentle mode is on THEN the overlay SHALL NOT flicker, SHALL NOT pulse the splash, SHALL show far fewer ghosts and SHALL halve tint and vignette strength.
2. WHEN the operating system requests reduced motion THEN the overlay SHALL behave as if gentle mode is on.
3. The setting SHALL be saved with the contract.

## Requirement 6: Demonstrable in under a minute

**User story:** As a judge, I want to see the full ladder quickly, so that I can judge the idea without waiting 10 minutes.

#### Acceptance criteria
1. The dashboard SHALL offer 1x, 10x and 60x speed and a "Feed the ghost +10%" button.
