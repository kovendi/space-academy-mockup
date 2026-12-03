// Classic script (not a module). Pure knowledge-base logic (no DOM). window.knowledgeLogic.

window.knowledgeLogic = (function () {
  const NEW_LIMIT = 6;

  function statusOf(article) {
    if (article.read) return "read";
    if (article.progress > 0) return "progress";
    return article.isNew ? "new" : "todo";
  }

  function stats(articles) {
    const list = articles || [];
    const read = list.filter((a) => a.read);
    return {
      total: list.length,
      read: read.length,
      points: read.reduce((sum, a) => sum + a.points, 0),
      percent: list.length ? Math.round((read.length / list.length) * 100) : 0,
    };
  }

  function continueList(articles) {
    return (articles || []).filter((a) => statusOf(a) === "progress").sort((a, b) => b.progress - a.progress);
  }

  function newList(articles) {
    return (articles || []).filter((a) => statusOf(a) === "new").slice(0, NEW_LIMIT);
  }

  function minutesLeft(article) {
    return Math.max(1, Math.ceil((article.minutes * (100 - article.progress)) / 100));
  }

  function topicStats(topics, articles) {
    return (topics || []).map((topic) => {
      const own = (articles || []).filter((a) => a.topic === topic.id);
      const read = own.filter((a) => a.read).length;
      return { ...topic, total: own.length, read, complete: own.length > 0 && read === own.length };
    });
  }

  // Reading order for the list: half-read first, then new, then unread, then finished.
  const ORDER = { progress: 0, new: 1, todo: 2, read: 3 };

  function filterArticles(articles, { query = "", status = "all", topic = null, nameOf = () => "" } = {}) {
    const needle = query.trim().toLowerCase();
    return (articles || [])
      .filter((a) => !topic || a.topic === topic)
      .filter((a) => status === "all" || statusOf(a) === status)
      .filter((a) => !needle || (a.title + " " + a.summary + " " + nameOf(a)).toLowerCase().includes(needle))
      .map((a, index) => ({ article: a, index }))
      .sort((x, y) => ORDER[statusOf(x.article)] - ORDER[statusOf(y.article)] || x.index - y.index)
      .map((x) => x.article);
  }

  return { statusOf, stats, continueList, newList, minutesLeft, topicStats, filterArticles };
})();
