// Classic script (not a module). Pure logic for live events (no DOM, no storage). window.liveModule.
// Logic-only module: no paired CSS.
//
// A live event is set up by an admin: a broadcast (a host talking about a topic) with content
// attached (articles, quizzes). It has three moments, all absolute timestamps in ms:
//   startsAt      the broadcast begins; its quiz opens
//   endsAt        the broadcast ends
//   quizClosesAt  the quiz window shuts (some minutes after the end, so late viewers can finish)
//
// Phases: "upcoming" -> "live" -> "quiz" (broadcast over, quiz still open) -> "ended".
// A quiz window: "upcoming" -> "open" -> "expired".
//
// Usage: window.liveModule.phase(event, Date.now()); clock(ms) -> "12:05" or "1:02:05".

window.liveModule = (function () {
  const MINUTE = 60000;

  function phase(event, now) {
    if (now < event.startsAt) return "upcoming";
    if (now < event.endsAt) return "live";
    if (now < event.quizClosesAt) return "quiz";
    return "ended";
  }

  // The quiz window of one live quiz: { opensAt, closesAt } -> "upcoming" | "open" | "expired".
  function windowPhase(win, now) {
    if (now < win.opensAt) return "upcoming";
    return now < win.closesAt ? "open" : "expired";
  }

  const pad = (n) => String(n).padStart(2, "0");

  // Countdown text: mm:ss under an hour, h:mm:ss above.
  function clock(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }

  // Whole minutes left, rounded up (never 0 while time is left).
  function minutesLeft(ms) {
    return Math.max(0, Math.ceil(ms / MINUTE));
  }

  // 0..100 share of the broadcast that has played.
  function progress(event, now) {
    const span = event.endsAt - event.startsAt;
    if (span <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round(((now - event.startsAt) / span) * 100)));
  }

  // What the event shares: { quiz, article } flags from its content list (either or both).
  function shares(contents) {
    const list = contents || [];
    return { quiz: list.some((c) => c.type === "quiz"), article: list.some((c) => c.type === "article") };
  }

  // "18:30" in the clock of the device.
  function timeOfDay(ts, lang) {
    return new Date(ts).toLocaleTimeString(lang || undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
  }

  return { MINUTE, phase, windowPhase, clock, minutesLeft, progress, shares, timeOfDay };
})();
