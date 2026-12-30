// Simulation engine: same structure and result format for every career
(() => {
  const id = new URLSearchParams(location.search).get("career");
  const career = CAREERS.find((item) => item.id === id);
  const levels = career && SIMULATIONS[id];
  const level = Number(new URLSearchParams(location.search).get("level") || 1);
  const tasks = career && CATALOG[id].levels;
  const sim = levels && levels[level - 1];
  const root = document.querySelector("#simulation-root");

  if (career && tasks[level - 1] && !tasks[level - 1].ready) {
    root.innerHTML = `<h1>Level ${level} is coming soon</h1><p class="lead">This task has not been built yet.</p>${tasks[0].ready
      ? `<a class="btn btn-primary" href="simulation.html?career=${id}">Go to level 1</a>`
      : `<a class="btn btn-primary" href="careers.html#${id}">Back to career details</a>`}`;
    return;
  }

  if (!sim) {
    root.innerHTML = `<h1>Simulation not found</h1><p class="lead">Choose a career to open its simulation.</p><a class="btn btn-primary" href="careers.html">Explore careers</a>`;
    return;
  }

  const best = (n) => {
    const scores = ProgressStore.getResults(id, n).map((a) => a.score);
    return scores.length ? ` (best ${Math.max(...scores)})` : "";
  };

  function start() {
    root.innerHTML = `<div class="detail">
      <p><a class="back" href="careers.html#${id}">Back to career details</a></p>
      <h1>${career.title} Simulation</h1>
      <nav class="actions" aria-label="Difficulty level">${LEVELS.map(({ number: n, name }) => tasks[n - 1].ready
        ? `<a class="btn ${n === level ? "btn-primary" : "btn-secondary"}" ${n === level ? 'aria-current="page"' : ""} href="simulation.html?career=${id}&level=${n}">Level ${n}: ${name}${best(n)}</a>`
        : `<span class="btn btn-secondary soon">Level ${n}: Coming soon</span>`).join("")}</nav>
      <p class="lead">${sim.scenario}</p>
      <p><strong>Objective:</strong> ${sim.objective}</p>
      <p><strong>Instructions:</strong> ${sim.instructions}</p>
      <p><strong>Scoring:</strong> ${sim.criteria}</p>
      ${sim.hints ? `<details class="record"><summary>Hints</summary><ul class="bullets">${sim.hints.map((h) => `<li>${h.replace(/</g, "&lt;")}</li>`).join("")}</ul></details>` : ""}
      <form novalidate><fieldset class="task"><div id="task"></div>
        <button class="btn btn-primary" type="submit">Submit answers</button></fieldset></form>
      <p id="error" role="alert"></p>
      <section id="result" tabindex="-1" hidden></section></div>`;
    const form = root.querySelector("form");
    const task = root.querySelector("#task");
    sim.render(task, tasks[level - 1].simId);
    ProgressStore.markStarted(id, level);
    // Wide tables can be scrolled with the keyboard
    task.querySelectorAll(".preview:not(:has(iframe))").forEach((el) => { el.tabIndex = 0; });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const submit = form.querySelector("[type=submit]");
      submit.disabled = true;
      submit.textContent = "Checking...";
      const checks = await sim.evaluate(task, new FormData(form));
      submit.disabled = false;
      submit.textContent = "Submit answers";
      const failed = typeof checks === "string";
      const error = root.querySelector("#error");
      error.textContent = failed ? `Error: ${checks}` : "";
      if (failed) error.scrollIntoView({ block: "nearest" });
      if (!failed) finish(checks);
    });
  }

  function finish(checks) {
    const result = { careerId: id, level, score: checks.reduce((sum, c) => sum + c.points, 0), checks, completedAt: new Date().toISOString() };
    const saved = ProgressStore.recordCompletion(result);
    const count = ProgressStore.getResults(id, level).length;
    const list = (items, fallback) => items.length ? `<ul class="bullets">${items.map((c) => `<li><strong>${c.label}: ${c.points}/${c.max}.</strong> ${c.why}</li>`).join("")}</ul>` : `<p>${fallback}</p>`;
    const box = root.querySelector("#result");
    box.innerHTML = `<h2>Completed: ${result.score}/100</h2>
      <h3>What you did well</h3>${list(checks.filter((c) => c.points === c.max), "No criterion is fully met yet.")}
      <h3>What to improve</h3>${list(checks.filter((c) => c.points < c.max), "You met every criterion.")}
      <h3>Learning recommendation</h3><p>${sim.learn}</p>
      <p>This score reflects this task only, not your ability or career fit. </p>
      <p>${saved ? `Saved in this browser. Attempts kept for this level: ${count}.` : "This result could not be saved. Check your browser storage settings."}</p>
      <button class="btn btn-secondary" type="button">Try again</button>${tasks[level]?.ready ? ` <a class="btn btn-primary" href="simulation.html?career=${id}&level=${level + 1}">Go to level ${level + 1}</a>` : ""}`;
    box.hidden = false;
    // All four levels done: show a short summary
    const all = CATALOG[id].levels.map((_, i) => ProgressStore.getResults(id, i + 1).map((a) => a.score));
    if (all.every((scores) => scores.length)) {
      const best = all.map((scores) => Math.max(...scores));
      box.insertAdjacentHTML("afterbegin", `<div class="card well-done"><h2>Well done!</h2><p>You completed all four ${career.title} levels. Best scores: ${best.map((s, i) => `level ${i + 1}: ${s}`).join(", ")}. Average: ${Math.round(best.reduce((a, b) => a + b, 0) / best.length)}/100.</p><p><a href="report.html">See your report</a></p></div>`);
    }
    root.querySelector(".task").disabled = true;
    // Keep the answers so the student can improve them
    box.querySelector("button").addEventListener("click", () => {
      box.hidden = true;
      root.querySelector(".task").disabled = false;
      root.querySelector("h1").scrollIntoView();
    });
    box.focus();
  }

  start();
})();
