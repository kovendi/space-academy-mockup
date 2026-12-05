# Crew (Legénység) UI digest

Source: the old web client screenshots + `adult-user-features.md` section 8. Pages: `pages/crew` (state-driven) and `pages/crew-create` (found / edit).

## Flows
- **Found:** browse hero button -> `crew-create` (name 3-24, optional school/class, flag from color / pattern / emblem with live preview) -> back on `crew` with a "launched" celebration; the leader gets the invite card at once.
- **Join:** browse list -> detail sheet (stats, what the player would bring, team strengths, roster with points + strengths) -> Apply -> pending view (3-step tracker, withdraw) -> leader accepts -> "Welcome aboard" celebration with the crewmates waving.
- **Leader:** applicants (points, top strengths, "new strength for the crew"), accept / decline, member sheet (make leader, remove), invite link + QR + new link, edit, disband.
- **Member:** roster with contribution bars, team strengths, weekly goal, leave.
- One crew at a time. Demo states: `crew.html?crew=none|pending|member|leader`; `?mock=slow|error|empty`.

## Design decisions
- Both sides see strengths: applicants show theirs to the leader, the crew shows its team strengths to the applicant; "fits you" tags mark the two best matches in the list.
- The hero shows seats (avatars + dashed empty seats that scroll to the invite card) for the team-spirit feel.

## Open questions (working hypothesis)
- Does the invite link join immediately or only apply? Hypothesis: joins immediately (as in the old client).
- Seat limit: 30 in the old client, 12 for a new crew here. Hypothesis: configurable, min size for the leaderboard unknown.
- Weekly crew goal (1000 pts) and the "fit" threshold (70) are invented.
- Crew leaderboard page is not designed yet.

- Create/edit crew screen backdrop: `assets/crew-forge-loop.mp4` (6 s loop, 1280x720, Blender scene "CrewForge": astronaut welding a hull plate; source script `.claude/blender-ref-match/crewforge_build.py`).

## Background

The crew screen (browse, detail, home) plays `assets/deck-loop.mp4`: small astronauts walking across a starship deck, wired like the create/edit page (`.crew-bg` + scrim in `pages/crew/crew.css`). See `docs/background-animation.md`.
