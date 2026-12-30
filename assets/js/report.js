(() => {
  const root = document.querySelector("#report");
  const printButton = document.querySelector("#print");
  const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const date = (value) => new Date(value).toLocaleDateString("en-GB", { dateStyle: "medium" });
  const list = (items, fallback) => items.length ? `<ul class="bullets">${items.map((i) => `<li>${i}</li>`).join("")}</ul>` : `<p>${fallback}</p>`;
  const section = (title, content) => `<section class="report-section"><h2>${title}</h2>${content}</section>`;

  function render() {
    const stats = ProgressStats.compute(ProgressStore.load());
    printButton.hidden = stats.isEmpty;
    if (stats.isEmpty) {
      root.innerHTML = `<div class="card"><h2>Nothing to report yet</h2><p>Explore a career and try a simulation. Your report is built only from your saved activity.</p><p><a class="btn btn-primary" href="careers.html">Explore careers</a></p></div>`;
      return;
    }

    // The best attempt of each completed level
    const best = stats.careers.flatMap((career) => LEVELS.flatMap(({ number: level }) => {
      const own = stats.history.filter((a) => a.careerId === career.id && a.level === level && !a.archived);
      return own.length ? [{ ...own.reduce((top, a) => a.score > top.score ? a : top), career }] : [];
    }));
    const criteria = best.flatMap((a) => a.checks.map((k) => ({ ...k, career: a.career, where: `${a.career.title}, level ${a.level}` })));
    // Strengths and practice areas, grouped by career
    const perCareer = stats.careers.filter((c) => c.completed).map((c) => {
      const own = criteria.filter((k) => k.career.id === c.id);
      const strong = own.filter((k) => k.points === k.max).map((k) => esc(k.label));
      const weak = own.filter((k) => k.points < k.max).map((k) => `<strong>${esc(k.label)}</strong>, ${k.points}/${k.max}. ${esc(k.why)}`);
      return `<div class="career-block"><h3>${c.title} (${c.completed} of ${LEVELS.length} levels, average best ${c.average})</h3>
        <p><strong>Skills demonstrated:</strong> ${strong.join("; ") || "No criterion fully met yet."}</p>
        <p><strong>To practice:</strong></p>${list(weak, "No gaps in your best attempts.")}</div>`;
    }).join("");
    const finals = best.filter((a) => a.level === LEVELS.length).map((a) => `<strong>${a.career.title}</strong>: ${CATALOG[a.career.id].levels[a.level - 1].title}, ${a.score}/100 (${date(a.date)})`);
    const active = stats.careers.filter((c) => c.exploredAt || c.completed);
    const next = [
      ...best.filter((a) => a.score < 100).map((a) => `${a.career.title}, level ${a.level}: ${SIMULATIONS[a.career.id][a.level - 1].learn}`),
      ...active.flatMap((c) => {
        const open = c.levels.find((l) => l.ready && l.best === null);
        return open ? [`Try ${c.title} level ${open.number}.`] : [];
      }),
      ...active.map((c) => `${c.title} study direction: ${c.learning[0]}.`)
    ];
    const untried = stats.careers.filter((c) => !c.exploredAt && !c.completed).map((c) => `<a href="careers.html#${c.id}">${c.title}</a>`);

    root.innerHTML = `<p>Generated on ${date(Date.now())} from activity saved in this browser.</p>` +
      section("Overview", list([
        `Careers explored: ${stats.explored} of ${CAREERS.length}`,
        `Simulation levels completed: ${stats.completed} of ${stats.totalLevels}`,
        `Average best score: ${stats.average === null ? "no results yet" : `${stats.average}/100`}`,
        `Final projects completed: ${stats.finals} of ${CAREERS.length}`,
        `Saved attempts: ${stats.attempts}`
      ])) +
      section("Career exploration", list(active.map((c) => `<strong>${c.title}</strong>: ${c.exploredAt ? `details opened on ${date(c.exploredAt)}` : "details not opened"}; ${c.completed} of ${LEVELS.length} levels completed`), "")) +
      section("Performance", best.length ? `<div class="preview"><table><tr><th>Simulation</th><th>Best score</th><th>Date</th></tr>${best.map((a) => `<tr><td>${a.career.title}, level ${a.level}</td><td>${a.score}/100</td><td>${date(a.date)}</td></tr>`).join("")}</table></div>` : "<p>No simulations completed yet.</p>") +
      section("Final projects", list(finals, "No final project completed yet.")) +
      section("Skills and areas to improve", perCareer || "<p>Complete a simulation to see this.</p>") +
      (criteria.some((k) => k.answer) ? section("Your written work", list(criteria.filter((k) => k.answer).map((k) => `<strong>${esc(k.label.replace(" (completeness)", ""))}</strong> (${k.where}): ${esc(k.answer)}`), "")) : "") +
      section("Suggested next steps", list(next, "You completed every available level in the careers you tried.")) +
      section("Careers you have not tried", list(untried, "You have looked at every career.")) +
      `<p class="note"><strong>Please note:</strong> this is a summary of exploration activities. It is not a psychological assessment or a career recommendation, and scores describe only these simplified tasks.</p>`;
  }

  printButton.addEventListener("click", () => window.print());
  window.addEventListener("storage", render);
  window.addEventListener("pageshow", render);
  render();
})();
