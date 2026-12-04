// Pure leaderboard helpers (no DOM). Attaches window.leaderboardLogic.
window.leaderboardLogic = (function () {
  const SCOPES = ["players", "crews"];
  const PERIODS = ["season", "all"];

  // Initial state from the URL (?scope=crews&period=all&role=Pilóta); anything unknown falls back.
  function readState(search, roles) {
    const params = new URLSearchParams(search);
    const scope = SCOPES.indexOf(params.get("scope")) >= 0 ? params.get("scope") : "players";
    const period = PERIODS.indexOf(params.get("period")) >= 0 ? params.get("period") : "season";
    const role = scope === "players" && roles.indexOf(params.get("role")) >= 0 ? params.get("role") : null;
    return { scope, period, role };
  }

  // How far the player already is towards the next place's points (0-100).
  function gapPercent(me) {
    if (!me || !me.next || !me.next.points) return 100;
    return Math.max(4, Math.min(100, Math.round((me.points / me.next.points) * 100)));
  }

  function trendOf(movement) {
    return movement > 0 ? "up" : movement < 0 ? "down" : "same";
  }

  return { readState, gapPercent, trendOf };
})();
