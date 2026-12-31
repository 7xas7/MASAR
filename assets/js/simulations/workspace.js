// Reusable HTML + CSS + JavaScript workspace.
// Student code runs in a sandboxed iframe: it cannot reach MASAR or LocalStorage, and CSP blocks the network.
const Workspace = (() => {
  const LANGS = [["html", "HTML"], ["css", "CSS"], ["js", "JavaScript"]];

  // Helpers available to the tests inside the iframe
  function testHelpers() {
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => [...document.querySelectorAll(s)];
    const shown = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
    const lum = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
    const contrast = (el) => {
      const style = getComputedStyle(el);
      const bg = style.backgroundColor === "rgba(0, 0, 0, 0)" ? "rgb(255,255,255)" : style.backgroundColor;
      const [a, b] = [lum(style.color), lum(bg)].sort((x, y) => y - x);
      return (a + 0.05) / (b + 0.05);
    };
    const columns = (s) => new Set($$(s).filter(shown).map((el) => Math.round(el.getBoundingClientRect().left))).size;
    const fits = () => document.documentElement.scrollWidth <= innerWidth;
    return { $, $$, shown, contrast, columns, fits };
  }

  function page(code, extra) {
    const safe = (js) => js.replace(/<\/script/gi, "<\\/script");
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>const send = (m) => parent.postMessage(m, "*");
window.onerror = (message) => send({ log: "Error: " + message });
console.log = (...a) => send({ log: a.join(" ") });
// On-screen arrow buttons for touch screens
window.addEventListener("message", (e) => { if (e.source === parent && e.data.key) document.dispatchEvent(new KeyboardEvent("keydown", { key: e.data.key, bubbles: true })); });<\/script>
<style>body{background:#fff;color:#000;font-family:sans-serif}</style><style>${code.css.replace(/<\/style/gi, "")}</style></head>
<body>${code.html}<script>${safe(code.js)}<\/script>${extra || ""}</body></html>`;
  }

  // Run the tests in a hidden frame of a given width
  function runTests(code, tests, width) {
    return new Promise((resolve) => {
      const frame = document.createElement("iframe");
      const token = String(Math.random());
      frame.setAttribute("sandbox", "allow-scripts allow-forms");
      frame.setAttribute("aria-hidden", "true");
      frame.tabIndex = -1;
      frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${width}px;height:700px;border:0`;
      const done = (result) => {
        clearTimeout(timer);
        window.removeEventListener("message", listen);
        frame.remove();
        resolve(result);
      };
      const listen = (event) => {
        if (event.source === frame.contentWindow && event.data.token === token) done(event.data.results);
      };
      const timer = setTimeout(() => done(null), 3000);
      window.addEventListener("message", listen);
      frame.srcdoc = page(code, `<script>setTimeout(() => {
        const t = (${testHelpers})();
        let results = {};
        try { results = (function ${tests.toString().replace(/^[^(]*/, "")})(t); } catch (e) { send({ log: "Check failed: " + e.message }); }
        send({ token: "${token}", results });
      }, 100);<\/script>`);
      document.body.append(frame);
    });
  }

  // spec: scenario, objective, instructions, learn, hints, starter, checks, tests(t) -> { key: true/false }
  return (spec) => ({
    ...spec,
    criteria: spec.checks.map((c) => `${c.label} (${c.max})`).join(", ") + ".",
    render(box, simId) {
      const locked = spec.locked || [];
      const code = { ...spec.starter, ...ProgressStore.getDraft(simId) };
      locked.forEach((key) => { code[key] = spec.starter[key]; });
      box.innerHTML = `<div class="workspace">
          <div>${LANGS.map(([key, name]) => `<label class="field">${name}${locked.includes(key) ? " (ready, read only)" : ""}<textarea name="${key}" rows="9" ${locked.includes(key) ? "readonly" : ""} spellcheck="false" autocapitalize="off"></textarea></label>`).join("")}</div>
          <div>
            <div class="actions">
              <button type="button" class="btn btn-primary" data-run>Run</button>
              <button type="button" class="btn btn-secondary" data-width="320px">Phone view</button>
              <button type="button" class="btn btn-secondary" data-width="100%">Full view</button>
              <button type="button" class="btn btn-secondary" data-restore>Restore starter code</button>
            </div>
            ${spec.keys ? `<div class="actions keys"><button type="button" class="btn btn-secondary" data-key="ArrowLeft" aria-label="Press left arrow in the preview">&#8592;</button><button type="button" class="btn btn-secondary" data-key="ArrowRight" aria-label="Press right arrow in the preview">&#8594;</button></div>` : ""}
            <div class="preview"><iframe title="Live preview of your page" sandbox="allow-scripts allow-forms"></iframe></div>
            <p>Console</p><pre class="console" aria-live="polite"></pre>
          </div>
        </div>`;
      const frame = box.querySelector("iframe"), output = box.querySelector(".console");
      const fields = Object.fromEntries(LANGS.map(([key]) => [key, box.querySelector(`[name=${key}]`)]));
      LANGS.forEach(([key]) => { fields[key].value = code[key]; });
      this.read = () => Object.fromEntries(LANGS.map(([key]) => [key, fields[key].value]));
      const run = () => { output.textContent = ""; frame.srcdoc = page(this.read()); };
      box.oninput = () => ProgressStore.saveDraft(simId, this.read());
      box.onclick = (event) => {
        const button = event.target.closest("button");
        if (!button) return;
        if (button.hasAttribute("data-run")) run();
        if (button.dataset.key) frame.contentWindow.postMessage({ key: button.dataset.key }, "*");
        if (button.dataset.width) frame.style.width = button.dataset.width;
        if (button.hasAttribute("data-restore") && confirm("Replace your code with the starter code?")) {
          LANGS.forEach(([key]) => { fields[key].value = spec.starter[key]; });
          ProgressStore.saveDraft(simId, this.read());
          run();
        }
      };
      window.onmessage = (event) => {
        if (event.source === frame.contentWindow && typeof event.data.log === "string") output.textContent += event.data.log.slice(0, 300) + "\n";
      };
      run();
    },
    async evaluate() {
      const code = this.read();
      const narrow = await runTests(code, spec.tests, 320);
      const wide = narrow && await runTests(code, spec.tests, 800);
      if (!wide) return "Your code did not finish. Look for an endless loop or an error.";
      return spec.checks.map((c) => UI.check(c.label, (c.wide ? wide : narrow)[c.key] === true ? c.max : 0, c.max, c.why));
    }
  });
})();
