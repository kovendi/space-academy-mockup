// Classic script (not a module). Article data layer: extends window.storage. Load it after
// storage.js, seed-knowledge.js and seed-article.js. The player's reads live in the db:
//   articlesRead[articleId] = { points }   (points banked when "Elolvastam" was tapped)
//   articleTime[articleId] = seconds spent on the article page. From MIN_SECONDS on an unread
//   article counts as "reading" (shows in "Continue"), its progress = time / reading time.
// getKnowledge() / getProfile() merge it in, so lists, hero and chip update by themselves.
(function () {
  const storage = window.storage;
  const localize = (value) => (window.SEED_EN ? window.SEED_EN.localize(value) : value);
  const reads = () => storage.getUserData("articlesRead") || {};

  const MIN_SECONDS = 60;
  const MAX_PROGRESS = 95;
  const times = () => storage.getUserData("articleTime") || {};

  function withReads(data) {
    const done = reads();
    const spent = times();
    const articles = (data.knowledge.articles || []).map((a) => {
      if (done[a.id]) return { ...a, read: true, progress: 100 };
      const seconds = spent[a.id] || 0;
      if (a.read || seconds < MIN_SECONDS) return a;
      const timed = Math.min(MAX_PROGRESS, Math.round((seconds / (a.minutes * 60)) * 100));
      return { ...a, progress: Math.max(a.progress, timed, 1), isNew: false };
    });
    return { ...data, articles };
  }

  const getKnowledgeBase = storage.getKnowledge;
  storage.getKnowledge = (options) => {
    const data = getKnowledgeBase(options);
    return { ...data, articles: withReads({ knowledge: data }).articles };
  };

  // The mission map resolves its quizzes' related articles itself, so the reads are merged in here
  // too: an article read anywhere (knowledge base, another quiz) lights the read star.
  const getMissionsBase = storage.getMissions;
  storage.getMissions = (options) => {
    const data = getMissionsBase(options);
    const merged = withReads({ knowledge: getKnowledgeBase(options) }).articles;
    const fresh = (a) => {
      const now = merged.find((m) => m.id === a.id);
      return now ? { ...a, read: now.read, progress: now.progress, isNew: now.isNew } : a;
    };
    return { ...data, quizzes: data.quizzes.map((q) => ({ ...q, articles: q.articles.map(fresh) })) };
  };

  // The home screen's article list follows the player's reads and reading progress too.
  const getHomeBase = storage.getHome;
  storage.getHome = (options) => {
    const data = getHomeBase(options);
    const merged = withReads({ knowledge: getKnowledgeBase(options) }).articles;
    const articles = (data.articles || []).map((a) => {
      const now = merged.find((m) => m.id === a.id);
      return now ? { ...a, read: now.read, progress: now.progress, isNew: now.isNew } : a;
    });
    return { ...data, articles };
  };

  const getProfileBase = storage.getProfile;
  storage.getProfile = (options) => {
    const data = getProfileBase(options);
    const earned = Object.values(reads()).reduce((sum, r) => sum + r.points, 0);
    if (!earned || !data.player) return data;
    const player = { ...data.player, seasonPoints: data.player.seasonPoints + earned, totalPoints: data.player.totalPoints + earned };
    return { ...data, player };
  };

  // One article with its body blocks and `read`; null for an unknown id.
  function getArticle(id) {
    const knowledge = storage.getKnowledge();
    const article = knowledge.articles.find((a) => a.id === id);
    if (!article) return null;
    const seed = window.SEED_ARTICLE || { bodies: {}, fallback: [] };
    const topic = knowledge.topics.find((x) => x.id === article.topic);
    const track = knowledge.tracks.find((x) => x.id === article.track);
    const body = seed.bodies[id] || [article.summary, ...seed.fallback];
    return { ...article, topicInfo: topic, trackInfo: track, body: localize(body) };
  }

  // Banks the points once; reading again later gives nothing. Returns true when points were granted.
  function markArticleRead(id) {
    const all = reads();
    if (all[id]) return false;
    if (getArticleTime(id) < MIN_SECONDS) return false;
    const article = (window.SEED_KNOWLEDGE.articles || []).find((a) => a.id === id);
    if (!article) return false;
    all[id] = { points: article.points };
    storage.setUserData("articlesRead", all);
    storage.markStreakDay("knowledge");
    storage.markTaskDone("article");
    return true;
  }

  // Adds reading time for an unread article (called by the article page while it is open).
  function addArticleTime(id, seconds) {
    if (reads()[id]) return;
    const all = times();
    all[id] = (all[id] || 0) + seconds;
    storage.setUserData("articleTime", all);
  }

  function resetArticleReads() {
    storage.setUserData("articlesRead", undefined);
    storage.setUserData("articleTime", undefined);
  }

  const getArticleTime = (id) => times()[id] || 0;

  storage.ARTICLE_MIN_SECONDS = MIN_SECONDS;
  storage.getArticleTime = getArticleTime;
  storage.getArticle = getArticle;
  storage.markArticleRead = markArticleRead;
  storage.addArticleTime = addArticleTime;
  storage.resetArticleReads = resetArticleReads;
})();
