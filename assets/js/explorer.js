// Wrapped in a function so its names do not clash with app.js
(() => {
const listView = document.querySelector("#list-view");
const detailView = document.querySelector("#detail-view");
const grid = document.querySelector("#explorer-grid");
const search = document.querySelector("#search");
const area = document.querySelector("#area");
const coding = document.querySelector("#coding");
const count = document.querySelector("#result-count");
const empty = document.querySelector("#empty");

const ICONS = {
  frontend: "M8 6l-6 6 6 6M16 6l6 6-6 6",
  uiux: "M3 4h18v16H3zM3 9h18M9 9v11",
  marketing: "M3 10v4h4l9 5V5l-9 5zM20 9v6",
  security: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
  data: "M4 20V11M12 20V4M20 20v-7",
  ai: "M7 7h10v10H7zM12 2v5M12 17v5M2 12h5M17 12h5",
  mobile: "M7 2h10v20H7zM11 18h2",
  graphic: "M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3",
  game: "M6 8h12a4 4 0 010 8l-3-2H9l-3 2a4 4 0 010-8zM8 10v4M6 12h4",
  entrepreneur: "M9 18h6M10 22h4M12 2a7 7 0 00-4 13v1h8v-1a7 7 0 00-4-13z"
};
const icon = (id) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[id] || ""}"/></svg>`;
const text = (value) => value || "Not available yet.";
const list = (items) => Array.isArray(items) && items.length
  ? `<ul class="bullets">${items.map((item) => `<li>${item}</li>`).join("")}</ul>`
  : "<p>Not available yet.</p>";
const block = (title, content) => `<section><h2>${title}</h2>${content}</section>`;

function matches(career) {
  const haystack = [career.title, career.short, ...(career.skills || []), ...(career.tools || [])].join(" ").toLowerCase();
  return haystack.includes(search.value.trim().toLowerCase())
    && (!area.value || CATALOG[career.id].category === area.value)
    && (!coding.value || career.coding === coding.value);
}

function renderList() {
  const results = CAREERS.filter(matches);
  const progress = ProgressStats.compute(ProgressStore.load()).careers;
  const card = (career) => {
    const own = progress.find((c) => c.id === career.id);
    return `<article class="card">
      ${icon(career.id)}
      <h3>${text(career.title)}</h3>
      <p>${text(career.short)}</p>
      <div class="dots" aria-hidden="true">${own.levels.map((l) => `<span class="${l.status}"></span>`).join("")}</div>
      <p>${own.available ? `${own.status}: ${own.completed} of 4 levels` : "Simulations coming soon"}</p>
      <a class="btn btn-secondary" href="#${career.id}" aria-label="Explore ${career.title}">Explore</a>
    </article>`;
  };
  // Group by category
  grid.innerHTML = [...new Set(results.map((c) => CATALOG[c.id].category))].map((category) =>
    `<section><h2 class="category">${category}</h2><div class="grid">${results.filter((c) => CATALOG[c.id].category === category).map(card).join("")}</div></section>`).join("");
  count.textContent = `${results.length} of ${CAREERS.length} careers shown`;
  empty.hidden = results.length > 0;
}

function renderDetail(career) {
  if (!career) {
    detailView.innerHTML = `<h1 tabindex="-1">Career not found</h1><p><a href="#">Back to all careers</a></p>`;
    return;
  }
  ProgressStore.markExplored(career.id);
  const own = ProgressStats.compute(ProgressStore.load()).careers.find((c) => c.id === career.id);
  const statusText = { completed: "Completed", "in-progress": "In progress", "not-started": "Not started" };
  const levelList = `<ul class="levels">${own.levels.map((l) => l.ready
    ? `<li><a class="${l.status === "completed" ? "done" : ""}" href="simulation.html?career=${career.id}&level=${l.number}"><span>Level ${l.number}: ${l.title}</span><span>${l.best === null ? statusText[l.status] : `Best ${l.best}`}</span></a></li>`
    : `<li><span class="soon"><span>Level ${l.number}: ${l.title}</span><span>Coming soon</span></span></li>`).join("")}</ul>`;
  detailView.innerHTML = `
    <p><a class="back" href="#">Back to all careers</a></p>
    ${icon(career.id)}
    <h1 tabindex="-1">${text(career.title)}</h1>
    <p class="lead">${text(career.short)}</p>
    ${block("Overview", `<p>Category: ${CATALOG[career.id].category}. Coding: ${text(career.coding)}.</p>`)}
    ${block("What professionals actually do", `<p>${text(career.detail)}</p>`)}
    ${block("Responsibilities", list(career.responsibilities))}
    ${block("Required skills", list(career.skills))}
    ${block("Common tools", list(career.tools))}
    ${block("Learning directions", list(career.learning))}
    ${block("Learning objectives", list(career.objectives))}
    ${block("Practical example", `<p>${text(career.example)}</p>`)}
    ${block("Simulation", `<p>${text(career.simulation)}</p>${levelList}
      ${own.available ? `<a class="btn btn-primary" href="simulation.html?career=${career.id}">Start Simulation</a>` : ""}`)}`;
}

function route(moveFocus) {
  const id = location.hash.slice(1);
  if (id === "main") return; // skip link, not a career
  const career = CAREERS.find((item) => item.id === id);
  listView.hidden = Boolean(id);
  detailView.hidden = !id;
  if (id) renderDetail(career);
  document.title = career ? `${career.title} | MASAR` : "Explore Careers | MASAR";
  if (moveFocus) {
    window.scrollTo(0, 0);
    document.querySelector(id ? "#detail-view h1" : "#list-title").focus();
  }
}

search.addEventListener("input", renderList);
area.addEventListener("change", renderList);
coding.addEventListener("change", renderList);
document.querySelector("#filters").addEventListener("submit", (event) => event.preventDefault());
document.querySelector("#filters").addEventListener("reset", () => setTimeout(renderList));
window.addEventListener("hashchange", () => route(true));

renderList();
route(false);
})();
