(() => {
  const $ = (selector) => document.querySelector(selector);
  const resetButton = $("#reset");
  const message = $("#reset-message");
  // Saved text is escaped because storage can be edited by hand
  const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const day = (date) => `<time datetime="${esc(date)}">${new Date(date).toLocaleDateString("en-GB", { dateStyle: "medium" })}</time>`;

  // Careers grouped by category, filtered by status
  function renderCareers(stats) {
    const status = $("#status").value;
    const shown = stats.careers.filter((c) => !status || c.status === status);
    const card = (c) => `<article class="card">
      <h4>${c.title}</h4>
      <p>${c.status}: ${c.completed} of ${LEVELS.length} levels${c.average === null ? "" : `, average best ${c.average}`}</p>
      <progress max="${LEVELS.length}" value="${c.completed}" aria-label="${c.title} levels completed"></progress>
      <ul class="levels">${c.levels.map((l) => `<li><a class="${l.best === null ? "" : "done"}" href="simulation.html?career=${c.id}&level=${l.number}"><span>${l.number === LEVELS.length ? "Final project" : `Level ${l.number}`}</span><span>${l.best !== null ? `Best ${l.best}` : l.status === "in-progress" ? "In progress" : "Not started"}</span></a></li>`).join("")}</ul>
    </article>`;
    $("#progress-grid").innerHTML = [...new Set(shown.map((c) => CATALOG[c.id].category))].map((category) =>
      `<h3 class="category">${category}</h3><div class="grid">${shown.filter((c) => CATALOG[c.id].category === category).map(card).join("")}</div>`).join("")
      || "<p>No careers have this status.</p>";
  }

  function render() {
    const stats = ProgressStats.compute(ProgressStore.load());
    $("#empty-state").hidden = !stats.isEmpty;
    $("#dashboard-content").hidden = stats.isEmpty;

    $("#stats").innerHTML = [
      [stats.explored, `/ ${CAREERS.length}`, "Careers explored"],
      [stats.completed, `/ ${stats.totalLevels}`, "Simulation levels completed"],
      [stats.average === null ? "None" : stats.average, stats.average === null ? "" : "/ 100", "Average best score"],
      [stats.finals, `/ ${CAREERS.length}`, "Final projects completed"],
      [stats.attempts, "", "Saved attempts"]
    ].map(([value, unit, label]) => `<div class="card stat"><strong>${value} <small>${unit}</small></strong><span>${label}</span></div>`).join("");
    $("#overall").value = stats.completed;
    $("#overall").max = stats.totalLevels;

    const explored = stats.careers.filter((c) => c.exploredAt);
    $("#explored").innerHTML = explored.map((c) => `<li><span><strong>${c.title}</strong><br>Explored ${day(c.exploredAt)}, ${c.completed} of ${LEVELS.length} levels completed</span>
      <span><a href="careers.html#${c.id}">View details</a> <a href="simulation.html?career=${c.id}">Open simulation</a></span></li>`).join("")
      || "<li>No career details opened yet.</li>";

    renderCareers(stats);
    const chosen = $("#history-career").value;
    const shownHistory = stats.history.filter((a) => !chosen || a.careerId === chosen);
    $("#history").innerHTML = shownHistory.map((a) => {
      const title = stats.careers.find((c) => c.id === a.careerId).title;
      return `<details class="record"><summary>${title}, level ${a.level}${a.archived ? " (earlier version)" : ""}: ${a.score}/100, ${day(a.date)}</summary>
        ${a.checks.length ? `<ul class="bullets">${a.checks.map((k) => `<li><strong>${esc(k.label)}: ${k.points}/${k.max}.</strong> ${esc(k.why)}${k.answer ? `<br>Your answer: ${esc(k.answer)}` : ""}</li>`).join("")}</ul>` : "<p>No criteria details were saved.</p>"}
        ${a.archived ? "" : `<p><a href="simulation.html?career=${a.careerId}&level=${a.level}">Try this level again</a></p>`}</details>`;
    }).join("") || "<p>No completed simulations for this choice yet.</p>";

    $("#activity").innerHTML = stats.activity.slice(0, 8).map((h) => `<li><span>${h.text}</span>${day(h.date)}</li>`).join("");
    resetButton.disabled = stats.isEmpty;
  }

  $("#history-career").insertAdjacentHTML("beforeend", CAREERS.map((c) => `<option value="${c.id}">${c.title}</option>`).join(""));
  $("#status").addEventListener("change", render);
  $("#history-career").addEventListener("change", render);
  resetButton.addEventListener("click", () => {
    if (!window.confirm("Delete all saved MASAR progress in this browser? This cannot be undone.")) return;
    message.textContent = ProgressStore.reset() ? "Progress deleted." : "Could not delete progress. Check your browser storage settings.";
    render();
    document.querySelector("#empty-state a").focus();
  });
  window.addEventListener("storage", render);
  window.addEventListener("pageshow", render);
  render();
})();
