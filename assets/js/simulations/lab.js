// Interface of the network lab (Cybersecurity level 2)
(() => {
  const NODES = { PC1: [60, 50], PC2: [60, 200], SW1: [180, 125], R1: [290, 125], R2: [470, 125], SW2: [580, 125], PC3: [690, 50], PC4: [690, 200] };
  const LINKS = [["PC1", "SW1"], ["PC2", "SW1"], ["SW1", "R1"], ["R1", "R2"], ["R2", "SW2"], ["SW2", "PC3"], ["SW2", "PC4"]];
  const esc = Kit.esc;
  let state;

  function load(simId) {
    const fresh = NetSim.create();
    try {
      const saved = JSON.parse(ProgressStore.getDraft(simId).state);
      NetSim.hosts(saved);
      NetSim.assess(saved);
      return saved;
    } catch (error) {
      return fresh; // no draft, or a damaged one
    }
  }

  function render(box, simId) {
    state = load(simId);
    const sessions = { R1: { mode: "user", log: "Type ? to see the commands.\n" }, R2: { mode: "user", log: "Type ? to see the commands.\n" } };
    const history = [];
    let selected = "PC1", back = 0;
    box.innerHTML = `<div class="mock"><p><strong>Address plan</strong></p>
        <p>LAN A (R1 g0/0): 192.168.10.0 /24, PC1 and PC2 static</p><p>Router link (g0/1 to g0/1): 10.0.0.0 /30</p><p>LAN B (R2 g0/0): 192.168.20.0 /24, PC3 and PC4 by DHCP from R2</p><p>Masks: /24 = 255.255.255.0, /30 = 255.255.255.252</p></div>
      <div class="preview" tabindex="0"><svg class="topology" viewBox="0 0 750 250" aria-label="Network topology: PC1 and PC2 on switch SW1, router R1, router R2, switch SW2 with PC3 and PC4"></svg></div>
      <div class="actions" role="group" aria-label="Select a device">${Object.keys(NODES).map((n) => `<button type="button" class="btn btn-secondary" data-device="${n}">${n}</button>`).join("")}</div>
      <div class="device"></div>
      <div class="actions"><button type="button" class="btn btn-secondary" data-check>Check network</button><button type="button" class="btn btn-secondary" data-wipe>Reset lab</button></div>
      <p class="hint" role="status"></p>`;
    const svg = box.querySelector("svg"), panel = box.querySelector(".device"), hint = box.querySelector(".hint");
    const save = () => ProgressStore.saveDraft(simId, { state: JSON.stringify(state) });

    function draw() {
      const up = (a, b) => {
        if (a === "R1" && b === "R2") return NetSim.linkUp(state);
        const r = a.startsWith("R") ? a : b.startsWith("R") ? b : null;
        return r ? state.routers[r].ifs["g0/0"].up : true;
      };
      svg.innerHTML = LINKS.map(([a, b]) => `<line class="${up(a, b) ? "up" : "down"}" x1="${NODES[a][0]}" y1="${NODES[a][1]}" x2="${NODES[b][0]}" y2="${NODES[b][1]}"/>`).join("")
        + `<text x="380" y="110">g0/1 link ${NetSim.linkUp(state) ? "up" : "down"}</text><text x="290" y="175">g0/0 ${state.routers.R1.ifs["g0/0"].up ? "up" : "down"}</text><text x="470" y="175">g0/0 ${state.routers.R2.ifs["g0/0"].up ? "up" : "down"}</text>`
        + Object.entries(NODES).map(([n, [x, y]]) => `<g data-device="${n}" class="${n === selected ? "selected" : ""}">${n.startsWith("R") ? `<circle cx="${x}" cy="${y}" r="28"/>` : `<rect x="${x - 30}" y="${y - 20}" width="60" height="40" rx="6"/>`}<text x="${x}" y="${y + 5}">${n}</text></g>`).join("");
      box.querySelectorAll("button[data-device]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.device === selected)));
    }

    function open() {
      if (selected.startsWith("SW")) {
        panel.innerHTML = `<h3>${selected}</h3><p>A layer 2 switch: it forwards frames inside one LAN. It needs no configuration in this lab.</p>`;
      } else if (selected.startsWith("R")) {
        const s = sessions[selected];
        panel.innerHTML = `<h3>${selected} command line</h3><pre class="console terminal" tabindex="0" aria-live="polite">${esc(s.log)}</pre>
          <div class="cli"><label for="cli">${esc(NetSim.prompt(state, selected, s))}</label><input id="cli" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="btn btn-secondary" data-send>Enter</button></div>`;
        panel.querySelector("pre").scrollTop = 1e6;
      } else {
        const pc = state.pcs[selected], live = NetSim.hosts(state)[selected], dhcp = pc.mode === "dhcp";
        const field = (key, label) => `<label class="field">${label}<input data-pc="${key}" value="${esc(live[key])}" ${dhcp ? "readonly" : ""} autocomplete="off"></label>`;
        panel.innerHTML = `<h3>${selected} settings</h3><label class="field">Addressing<select data-pc="mode"><option value="static">Static</option><option value="dhcp" ${dhcp ? "selected" : ""}>DHCP</option></select></label>
          ${field("ip", "IP address")}${field("mask", "Subnet mask")}${field("gw", "Default gateway")}
          ${dhcp && !live.ip ? "<p>No DHCP lease received yet.</p>" : ""}
          <div class="cli"><label for="target">Ping</label><input id="target" placeholder="IP address" autocomplete="off"><button type="button" class="btn btn-secondary" data-ping>Send</button></div><pre class="console" aria-live="polite"></pre>`;
      }
    }

    function command() {
      const input = panel.querySelector("#cli"), s = sessions[selected], line = input.value.slice(0, 120);
      const before = NetSim.prompt(state, selected, s);
      const output = NetSim.run(state, selected, s, line);
      s.log = (s.log + `${before} ${line}\n${output ? output + "\n" : ""}`).slice(-6000);
      if (line) history.push(line);
      back = 0;
      save(); draw(); open();
      panel.querySelector("#cli").focus();
    }
    function sendPing() {
      const result = NetSim.ping(state, selected, panel.querySelector("#target").value.trim());
      panel.querySelector("pre").textContent = result.ok ? "Reply received. Ping succeeded." : `Request failed. ${result.why}`;
    }

    box.onclick = (event) => {
      const el = event.target.closest("[data-device], button");
      if (!el) return;
      if (el.dataset.device) { selected = el.dataset.device; draw(); open(); }
      else if (el.hasAttribute("data-send")) command();
      else if (el.hasAttribute("data-ping")) sendPing();
      else if (el.hasAttribute("data-check")) hint.textContent = NetSim.diagnose(state);
      else if (el.hasAttribute("data-wipe") && confirm("Erase all router and PC settings in this lab?")) {
        state = NetSim.create(); save(); render(box, simId);
      }
    };
    box.onchange = (event) => {
      const key = event.target.dataset.pc;
      if (!key) return;
      state.pcs[selected][key] = event.target.value.trim();
      save(); draw();
      if (key === "mode") { open(); panel.querySelector("select").focus(); }
    };
    box.onkeydown = (event) => {
      if (event.target.tagName !== "INPUT") return;
      if (event.key === "Enter") {
        event.preventDefault(); // do not submit the whole lab
        if (event.target.id === "cli") command();
        if (event.target.id === "target") sendPing();
      }
      if (event.target.id === "cli" && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
        event.preventDefault();
        back = Math.max(0, Math.min(history.length, back + (event.key === "ArrowUp" ? 1 : -1)));
        event.target.value = back ? history[history.length - back] : "";
      }
    };
    draw(); open();
  }

  SIMULATIONS.security[1] = {
    scenario: "A small company has two offices, each with a switch and two computers, joined by two routers. Nothing is configured yet.",
    objective: "Build a working, documented network with static addresses, DHCP and static routing.",
    instructions: "Select a device to configure it. Routers use a command line (type ? for help). Follow the address plan, test with ping, then submit.",
    criteria: "Router interfaces (25), static PCs (15), DHCP (20), static routing (20), connectivity (15), saved configuration (5). Any working solution counts.",
    learn: "Practice subnetting, DHCP and routing, then try the same design in Cisco Packet Tracer.",
    hints: ["Router interfaces are shut down until you enable them.", "enable, then configure terminal, then interface g0/0.", "Each router needs a route to the other router's LAN.", "A DHCP pool needs a network and a default router. Exclude addresses already in use.", "Save with: write memory."],
    render,
    evaluate() {
      const x = NetSim.assess(state), part = (n, total, max) => Math.round(max * n / total);
      return [
        UI.check("Router interfaces", part(x.interfaces.filter(Boolean).length, 4, 25), 25, "Each interface needs an address in its subnet and must be enabled."),
        UI.check("Static PCs", part(x.statics.length, 2, 15), 15, "A host needs a unique address, mask and its router as gateway."),
        UI.check("DHCP", part(x.leases.length, 2, 14) + (x.excluded ? 6 : 0), 20, "The pool hands out address, mask and gateway; excluding the router address avoids conflicts."),
        UI.check("Static routing", part(x.routes.filter(Boolean).length, 2, 20), 20, "Both directions need a route."),
        UI.check("Connectivity tests", part(x.tests.length, 3, 15), 15, "End-to-end pings prove the whole design works."),
        UI.check("Saved configuration", x.saved ? 5 : 0, 5, "Unsaved router settings are lost on restart.")
      ];
    }
  };
})();
