// Reusable interactive parts. A task is a list of parts; each part draws itself and scores itself.
const Kit = (() => {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const need = (label) => `Please complete: ${label}.`;
  const part = (type, spec, render, score, wire) => ({ type, ...spec, render, score, wire });

  // Tick everything that applies; wrong ticks cancel right ones
  const mark = (name, label, options, correct, max, why) => part("mark", { name, label, correct, max },
    () => UI.group(name, label, options),
    (box, data) => data.getAll(name).length ? UI.check(label, UI.picks(data.getAll(name), correct, max), max, why) : need(label));

  const one = (name, label, options, scores, why) => {
    const max = Math.max(...Object.values(scores));
    return part("one", { name, label, scores, max }, () => UI.select(name, label, options),
      (box, data) => data.get(name) ? UI.check(label, scores[data.get(name)], max, why) : need(label));
  };

  const num = (name, label, answer, max, why) => part("num", { name, label, answer, max },
    () => UI.number(name, label),
    (box, data) => data.get(name) ? UI.check(label, Number(data.get(name)) === answer ? max : 0, max, why) : need(label));

  // Add steps and arrange them. rules: [before, after]. bad: steps that should be left out.
  const order = (name, label, items, rules, bad, max, why) => {
    let chosen = [];
    return part("order", { name, label, items, bad, max },
      () => `<fieldset data-order="${name}"><legend>${label}</legend><div class="actions">${UI.shuffle(Object.entries(items)).map(([k, v]) => `<button type="button" class="btn btn-secondary" data-add="${k}">Add: ${v}</button>`).join("")}</div><ol class="flow" aria-live="polite"></ol></fieldset>`,
      () => {
        if (chosen.length < 3) return `Add at least three steps: ${label}.`;
        const kept = rules.filter(([a, b]) => chosen.includes(a) && chosen.includes(b) && chosen.indexOf(a) < chosen.indexOf(b)).length;
        const penalty = chosen.filter((k) => bad.includes(k)).length * Math.round(max / 3);
        return UI.check(label, Math.max(0, Math.round(max * kept / rules.length) - penalty), max, why);
      },
      (box) => {
        chosen = [];
        const root = box.querySelector(`[data-order="${name}"]`), list = root.querySelector("ol");
        root.addEventListener("click", (event) => {
          const b = event.target.closest("button");
          if (!b) return;
          const i = Number(b.dataset.i), act = b.dataset.act;
          if (b.dataset.add) chosen.push(b.dataset.add);
          if (act === "del") chosen.splice(i, 1);
          const j = act === "up" ? i - 1 : act === "down" ? i + 1 : i;
          if ((act === "up" || act === "down") && j >= 0 && j < chosen.length) [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
          list.innerHTML = chosen.map((k, n) => `<li><span>${n + 1}. ${items[k]}</span> ${[["up", "Up"], ["down", "Down"], ["del", "Remove"]].map(([a, t]) => `<button type="button" data-act="${a}" data-i="${n}" aria-label="${t}: ${items[k]}">${t}</button>`).join("")}</li>`).join("");
          root.querySelectorAll("[data-add]").forEach((x) => { x.disabled = chosen.includes(x.dataset.add); });
          // Keep keyboard focus inside the builder
          const at = b.dataset.add ? chosen.length - 1 : Math.max(0, Math.min(act === "del" ? i : j, chosen.length - 1));
          (list.querySelector(`[data-i="${at}"][data-act="${act || "up"}"]`) || root.querySelector("[data-add]:not(:disabled)"))?.focus();
        });
      });
  };

  // Place every item somewhere (wireframe zones, calendar days, measures)
  const assign = (name, label, items, zones, answers, max, why) => part("assign", { name, label, items, answers, max },
    () => `<fieldset><legend>${label}</legend>${UI.shuffle(Object.entries(items)).map(([k, v]) => UI.select(`${name}-${k}`, v, zones, true)).join("")}</fieldset>`,
    (box, data) => {
      const keys = Object.keys(items);
      if (keys.some((k) => !data.get(`${name}-${k}`))) return need(label);
      const right = keys.filter((k) => answers[k].includes(data.get(`${name}-${k}`))).length;
      return UI.check(label, Math.round(max * right / keys.length), max, why);
    });

  // Written answers: only length and variety can be checked without AI
  const text = (name, label, words, max, why) => part("text", { name, label, words, max },
    () => `<label class="field">${label} (at least ${words} words)<textarea name="${name}" rows="4" data-save></textarea></label>`,
    (box, data) => {
      const answer = data.get(name).trim();
      if (!answer) return need(label);
      const list = answer.toLowerCase().split(/\s+/);
      const count = Math.min(list.length, new Set(list).size * 2);
      return { ...UI.check(`${label} (completeness)`, Math.round(max * Math.min(1, count / words)), max, `${why} Only length and variety are checked, not quality.`), answer: answer.slice(0, 1500) };
    });

  const budget = (name, label, options, weak, strong, max, why) => part("budget", { name, label, options, weak, strong, max },
    () => `<fieldset><legend>${label} (total 100)</legend>${options.map(([v, t]) => UI.number(`${name}-${v}`, t)).join("")}</fieldset>`,
    (box, data) => {
      const value = (v) => Number(data.get(`${name}-${v}`));
      const all = options.map(([v]) => value(v));
      if (all.some((v) => v < 0) || all.reduce((a, b) => a + b, 0) !== 100) return "Budget values must be positive and total 100.";
      const points = value(weak) <= 10 && value(strong) >= 30 ? max : value(weak) <= 30 ? Math.round(max / 2) : 0;
      return UI.check(label, points, max, why);
    });

  // Draw a chart from the student's choices
  const chart = (name, labels, series, good, max, why) => part("chart", { name, series: Object.keys(series), good, max, label: "Chart choices" },
    () => `<fieldset data-chart="${name}"><legend>Build your chart</legend>${UI.select(`${name}-type`, "Chart type", [["bar", "Bar"], ["line", "Line"], ["pie", "Pie"]], true)}${UI.select(`${name}-series`, "Values to show", Object.keys(series).map((s) => [s, s]), true)}<div class="chart" role="img" aria-label="Chart preview"></div></fieldset>`,
    (box, data) => {
      const type = data.get(`${name}-type`), picked = data.get(`${name}-series`);
      if (!type || !picked) return "Choose a chart type and values.";
      return UI.check("Chart choices", (type === good.type ? max / 2 : 0) + (picked === good.series ? max / 2 : 0), max, why);
    },
    (box) => {
      const root = box.querySelector(`[data-chart="${name}"]`), view = root.querySelector(".chart");
      root.addEventListener("change", () => {
        const [type, picked] = [...root.querySelectorAll("select")].map((s) => s.value);
        if (!type || !picked) return;
        const values = series[picked], top = Math.max(...values), total = values.reduce((a, b) => a + b, 0);
        const legend = labels.map((l, i) => `${l}: ${values[i]}`);
        view.setAttribute("aria-label", `${type} chart of ${picked}. ${legend.join(", ")}`);
        if (type === "bar") view.innerHTML = legend.map((t, i) => `<div class="bar"><span style="width:${values[i] / top * 100}%"></span>${t}</div>`).join("");
        else if (type === "line") view.innerHTML = `<svg viewBox="0 0 300 110"><polyline fill="none" stroke="#C4A7FF" stroke-width="3" points="${values.map((v, i) => `${10 + i * 280 / (values.length - 1)},${105 - v / top * 95}`).join(" ")}"/></svg><p>${legend.join(" | ")}</p>`;
        else {
          let at = 0;
          const colors = ["#C4A7FF", "#8965E8", "#4b3a8f", "#ffffff"];
          const stops = values.map((v, i) => `${colors[i % 4]} ${at}% ${at += v / total * 100}%`);
          view.innerHTML = `<div class="pie" style="background:conic-gradient(${stops.join(",")})"></div><p>${legend.join(" | ")}</p>`;
        }
      });
    });

  // A table that can be filtered and sorted; rows may be marked
  const table = (name, headers, rows, filterColumn) => ({
    html: `<div data-table="${name}"><label class="field">Show ${headers[filterColumn]}<select data-filter><option value="">All</option>${[...new Set(rows.map((r) => r[filterColumn]))].map((v) => `<option>${esc(v)}</option>`).join("")}</select></label>
      <div class="preview" tabindex="0"><table><thead><tr><th>Mark</th>${headers.map((h, i) => `<th><button type="button" data-sort="${i + 1}">${h}</button></th>`).join("")}</tr></thead>
      <tbody>${rows.map((r, n) => `<tr><td><input type="checkbox" name="${name}" value="${n}" aria-label="Mark row: ${esc(r.join(", "))}"></td>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`,
    wire(box) {
      const root = box.querySelector(`[data-table="${name}"]`), body = root.querySelector("tbody");
      root.querySelector("[data-filter]").addEventListener("change", (e) => {
        [...body.rows].forEach((row) => { row.hidden = !!e.target.value && row.cells[filterColumn + 1].textContent !== e.target.value; });
      });
      root.addEventListener("click", (e) => {
        const b = e.target.closest("[data-sort]");
        if (!b) return;
        const i = Number(b.dataset.sort);
        body.append(...[...body.rows].sort((a, c) => a.cells[i].textContent.localeCompare(c.cells[i].textContent, "en", { numeric: true })));
      });
    }
  });
  const markRows = (name, label, correct, max, why) => part("mark", { name, label, correct, max }, () => "",
    (box, data) => data.getAll(name).length ? UI.check(label, UI.picks(data.getAll(name).map(Number), correct, max), max, why) : need(label));

  // Controls with a live preview. checks: [{ label, max, why, test(values) }]
  const design = (name, fields, draw, checks) => part("design", { name, checks },
    () => `<div class="designer" data-design="${name}"><div>${fields.map(([key, label, type, value, options]) => type === "select"
      ? UI.select(`${name}-${key}`, label, options, true)
      : `<label class="field">${label}<input type="${type}" name="${name}-${key}" value="${value}"${type === "number" ? ' min="0"' : ""}></label>`).join("")}</div><div class="artboard" aria-live="polite"></div></div>`,
    (box) => checks.map((c) => UI.check(c.label, c.test(values(box, name, fields)) ? c.max : 0, c.max, c.why)),
    (box) => {
      const root = box.querySelector(`[data-design="${name}"]`);
      const update = () => { root.querySelector(".artboard").innerHTML = draw(values(box, name, fields)); };
      root.addEventListener("input", update);
      update();
    });
  const values = (box, name, fields) => Object.fromEntries(fields.map(([key, , type]) => {
    const value = box.querySelector(`[name="${name}-${key}"]`).value;
    return [key, type === "number" ? Number(value) : value];
  }));
  // Contrast ratio of two #rrggbb colors
  const contrast = (a, b) => {
    const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  const task = (info) => ({
    ...info,
    criteria: info.parts.flatMap((p) => p.checks || [p]).map((p) => `${p.label} (${p.max})`).join(", ") + ".",
    render(box, simId) {
      box.innerHTML = (info.show || "") + info.parts.map((p) => p.render()).join("");
      info.wire?.(box);
      info.parts.forEach((p) => p.wire?.(box));
      // Written work is kept as a draft
      const draft = ProgressStore.getDraft(simId);
      const fields = [...box.querySelectorAll("[data-save]")];
      fields.forEach((f) => { f.value = draft[f.name] || ""; });
      box.oninput = () => { if (fields.length) ProgressStore.saveDraft(simId, Object.fromEntries(fields.map((f) => [f.name, f.value]))); };
    },
    evaluate(box, data) {
      const checks = info.parts.map((p) => p.score(box, data));
      return checks.find((c) => typeof c === "string") || checks.flat();
    }
  });

  return { task, mark, one, num, order, assign, text, budget, chart, table, markRows, design, contrast, esc };
})();
