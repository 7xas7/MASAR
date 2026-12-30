// The only file that touches LocalStorage.
// Version 2: { version, explored: { careerId: date }, started: { simId: date },
//   attempts: [{ id, simId, careerId, level, score, checks, completedAt }] }
const ProgressStore = (() => {
  const KEY = "masar.progress";
  const BACKUP = "masar.progress.backup"; // copy of data that had invalid parts
  const OLD = "masar.progress.v1"; // copy made before upgrading
  const DRAFTS = "masar.drafts";
  const VERSION = 2;
  const empty = () => ({ version: VERSION, explored: {}, started: {}, attempts: [] });

  const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  const isCareer = (id) => Object.prototype.hasOwnProperty.call(CATALOG, id);
  const isDate = (v) => typeof v === "string" && !Number.isNaN(Date.parse(v));
  const isPoints = (v) => Number.isFinite(v) && v >= 0 && v <= 100;
  const slotOf = (careerId, simId) => CATALOG[careerId].levels.findIndex((t) => t.simId === simId) + 1;

  function cleanAttempt(a) {
    if (!isObject(a) || !isCareer(a.careerId) || ![1, 2, 3, 4].includes(a.level) || !isPoints(a.score) || !isDate(a.completedAt)) return null;
    // Version 1 had no simId
    const simId = typeof a.simId === "string" ? a.simId : LEGACY_TASKS[a.careerId]?.[a.level - 1];
    if (!simId) return null;
    const checks = Array.isArray(a.checks) ? a.checks.filter((c) => isObject(c) && typeof c.label === "string" && isPoints(c.points) && isPoints(c.max)) : [];
    return {
      id: typeof a.id === "string" ? a.id : `${simId}-${a.completedAt}`,
      simId, careerId: a.careerId, level: a.level, score: Math.round(a.score),
      checks: checks.map(({ label, points, max, why, answer }) => ({ label, points, max, why: typeof why === "string" ? why : "", ...(typeof answer === "string" && { answer }) })),
      completedAt: a.completedAt
    };
  }

  // Keep what is valid, drop what is not
  function sanitize(data) {
    const clean = empty();
    if (!isObject(data)) return clean;
    const simIds = new Set([...Object.values(CATALOG).flatMap((c) => c.levels.map((t) => t.simId)), ...Object.values(LEGACY_TASKS).flat()]);
    if (isObject(data.explored)) {
      for (const [id, date] of Object.entries(data.explored)) if (isCareer(id) && isDate(date)) clean.explored[id] = date;
    }
    if (isObject(data.started)) {
      for (const [simId, date] of Object.entries(data.started)) if (simIds.has(simId) && isDate(date)) clean.started[simId] = date;
    }
    const seen = new Set();
    for (const item of Array.isArray(data.attempts) ? data.attempts : []) {
      const attempt = cleanAttempt(item);
      if (attempt && !seen.has(attempt.id)) { seen.add(attempt.id); clean.attempts.push(attempt); }
    }
    return clean;
  }

  function read() {
    let raw = null;
    try {
      raw = localStorage.getItem(KEY);
      if (raw === null) return empty();
      const parsed = JSON.parse(raw);
      const clean = sanitize(parsed);
      if (!isObject(parsed) || !Array.isArray(parsed.attempts) || parsed.attempts.length !== clean.attempts.length) localStorage.setItem(BACKUP, raw);
      // Upgrade older data once, keeping the original
      else if (!(parsed.version >= VERSION)) {
        localStorage.setItem(OLD, raw);
        localStorage.setItem(KEY, JSON.stringify(clean));
      }
      return clean;
    } catch (error) {
      try { if (raw !== null) localStorage.setItem(BACKUP, raw); } catch (ignored) { /* storage unavailable */ }
      return empty();
    }
  }

  // level follows the task; a task that was replaced is marked archived
  function load() {
    const data = read();
    data.attempts = data.attempts.map((a) => {
      const slot = slotOf(a.careerId, a.simId);
      return { ...a, level: slot || a.level, archived: slot === 0 };
    });
    return data;
  }

  function update(change) {
    try {
      const raw = localStorage.getItem(KEY);
      // Never overwrite data written by a newer version of MASAR
      let version = 0;
      try { version = JSON.parse(raw)?.version || 0; } catch (ignored) { /* read() backs it up */ }
      if (version > VERSION) return false;
      const data = read();
      change(data);
      localStorage.setItem(KEY, JSON.stringify(sanitize(data)));
      return true;
    } catch (error) {
      return false; // storage blocked or full
    }
  }

  function markExplored(careerId) {
    if (!isCareer(careerId) || read().explored[careerId]) return true;
    return update((data) => { data.explored[careerId] = new Date().toISOString(); });
  }

  function markStarted(careerId, level) {
    const task = isCareer(careerId) && CATALOG[careerId].levels[level - 1];
    if (!task) return true;
    // The latest visit is kept so the home page can offer to continue
    return update((data) => { data.started[task.simId] = new Date().toISOString(); });
  }

  // Results of the tasks that are currently at these levels
  function getResults(careerId, level) {
    return load().attempts.filter((a) => a.careerId === careerId && !a.archived && (!level || a.level === level));
  }

  // An identical result to the previous attempt updates its date instead of adding a copy
  function recordCompletion(result) {
    const task = isCareer(result.careerId) && CATALOG[result.careerId].levels[result.level - 1];
    if (!task) return false;
    const attempt = cleanAttempt({ ...result, simId: task.simId, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` });
    if (!attempt) return false;
    const signature = (a) => JSON.stringify([a.score, a.checks.map((c) => [c.label, c.points, c.answer])]);
    return update((data) => {
      const previous = data.attempts.filter((a) => a.simId === attempt.simId).pop();
      if (previous && signature(previous) === signature(attempt)) previous.completedAt = attempt.completedAt;
      else data.attempts.push(attempt);
    });
  }

  // Unsubmitted code, kept separately from results
  function readDrafts() {
    try {
      const drafts = JSON.parse(localStorage.getItem(DRAFTS));
      return isObject(drafts) ? drafts : {};
    } catch (error) {
      return {};
    }
  }

  function getDraft(simId) {
    const draft = readDrafts()[simId];
    if (!isObject(draft)) return {};
    return Object.fromEntries(Object.entries(draft).filter(([, value]) => typeof value === "string"));
  }

  function saveDraft(simId, draft) {
    try {
      localStorage.setItem(DRAFTS, JSON.stringify({ ...readDrafts(), [simId]: draft }));
      return true;
    } catch (error) {
      return false;
    }
  }

  function reset() {
    try {
      [KEY, BACKUP, OLD, DRAFTS].forEach((key) => localStorage.removeItem(key));
      return true;
    } catch (error) {
      return false;
    }
  }

  return { load, markExplored, markStarted, recordCompletion, getResults, getDraft, saveDraft, reset };
})();
