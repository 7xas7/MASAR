// Every statistic is calculated here, so the Dashboard and Report always agree.
const ProgressStats = (() => {
  const mean = (values) => values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null;

  function compute(data) {
    const { explored, attempts } = data;
    const started = data.started || {};
    const careers = CAREERS.map((career) => {
      const tasks = CATALOG[career.id].levels;
      const own = attempts.filter((a) => a.careerId === career.id && !a.archived);
      const levels = tasks.map((task, i) => {
        const scores = own.filter((a) => a.level === i + 1).map((a) => a.score);
        const best = scores.length ? Math.max(...scores) : null;
        const status = best !== null ? "completed" : started[task.simId] ? "in-progress" : "not-started";
        return { ...task, number: i + 1, best, status };
      });
      const done = levels.filter((l) => l.best !== null);
      const status = done.length === LEVELS.length ? "Completed" : levels.some((l) => l.status !== "not-started") ? "In progress" : "Not started";
      return { ...career, exploredAt: explored[career.id] || null, levels, status, completed: done.length, available: tasks.filter((t) => t.ready).length, average: mean(done.map((l) => l.best)), attempts: own.length };
    });
    const newest = (a, b) => Date.parse(b.date) - Date.parse(a.date);
    const history = attempts.filter((a) => careers.some((c) => c.id === a.careerId)).map((a) => ({ ...a, date: a.completedAt })).sort(newest);
    const activity = [
      ...careers.filter((c) => c.exploredAt).map((c) => ({ date: c.exploredAt, text: `Explored ${c.title}` })),
      ...history.map((a) => ({ date: a.date, text: `Result recorded: ${careers.find((c) => c.id === a.careerId).title}, level ${a.level}${a.archived ? " (earlier version)" : ""}, ${a.score}/100` }))
    ].sort(newest);
    return {
      careers, history, activity,
      explored: careers.filter((c) => c.exploredAt).length,
      completed: careers.reduce((sum, c) => sum + c.completed, 0),
      totalLevels: careers.reduce((sum, c) => sum + c.available, 0),
      average: mean(careers.flatMap((c) => c.levels.filter((l) => l.best !== null).map((l) => l.best))),
      attempts: attempts.length,
      finals: careers.filter((c) => c.levels[LEVELS.length - 1].best !== null).length,
      isEmpty: activity.length === 0
    };
  }
  return { compute };
})();
