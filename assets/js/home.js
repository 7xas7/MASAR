// Home page: resume, career categories and a starting-point helper
(() => {
  const byId = (id) => CAREERS.find((c) => c.id === id);
  const link = (id) => `<a href="careers.html#${id}">${byId(id).title}</a>`;
  const categories = [...new Set(CAREERS.map((c) => CATALOG[c.id].category))];
  const inCategory = (name) => CAREERS.filter((c) => CATALOG[c.id].category === name);

  document.querySelector("#route").innerHTML = categories.map((name, i) => `<li><a href="#category-${i}">${name}</a></li>`).join("");
  document.querySelector("#career-grid").innerHTML = categories.map((name, i) => `<article class="card" id="category-${i}">
      <h3>${name}</h3><ul class="career-links">${inCategory(name).map((c) => `<li>${link(c.id)}</li>`).join("")}</ul></article>`).join("");

  // Continue: the unfinished task opened last, otherwise the next level of that career
  function renderResume() {
    const { started, attempts } = ProgressStore.load();
    const slots = CAREERS.flatMap((c) => CATALOG[c.id].levels.map((t, i) => ({ career: c, level: i + 1, simId: t.simId })));
    const done = new Set(attempts.map((a) => a.simId));
    const touched = slots.map((s) => {
      const dates = [started[s.simId], ...attempts.filter((a) => a.simId === s.simId).map((a) => a.completedAt)].filter(Boolean).map(Date.parse);
      return { ...s, last: Math.max(0, ...dates) };
    }).filter((s) => s.last).sort((a, b) => b.last - a.last);
    const latest = touched[0];
    const next = latest && (!done.has(latest.simId) ? latest : slots.find((s) => s.career.id === latest.career.id && !done.has(s.simId)));
    document.querySelector("#resume").innerHTML = next
      ? `<a class="btn btn-primary" href="simulation.html?career=${next.career.id}&level=${next.level}">Continue: ${next.career.title}, level ${next.level}</a>` : "";
  }

  // Suggestions from two interests. Not saved, and not a judgment of fit.
  const START = {
    web: { yes: ["frontend", "mobile"], no: ["uiux", "entrepreneur"] },
    games: { yes: ["game", "frontend"], no: ["graphic", "uiux"] },
    visual: { yes: ["frontend", "game"], no: ["graphic", "uiux"] },
    people: { yes: ["ai", "mobile"], no: ["marketing", "entrepreneur"] },
    systems: { yes: ["ai", "security"], no: ["data", "security"] }
  };
  const form = document.querySelector("#helper");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const picks = START[form.elements.like.value]?.[form.elements.code.value];
    document.querySelector("#suggestion").innerHTML = picks
      ? `You could start by exploring ${picks.map(link).join(" and ")}. This is only a starting point, so try others too.`
      : "Please answer both questions.";
  });

  renderResume();
  window.addEventListener("pageshow", renderResume);
})();
