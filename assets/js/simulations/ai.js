SIMULATIONS.ai = {
  scenario: "A school help desk wants incoming messages sorted to the right team. Mistakes could delay urgent requests.",
  objective: "Design a safe AI sorting workflow.",
  instructions: "Choose inputs, add steps and arrange them in order, then define the output and limitations.",
  criteria: "Inputs (20), step order (40), monitoring (10), output (15), limitations (15). Any order that keeps the dependencies scores fully; unsafe steps cost 20.",
  learn: "Study data minimization, human review and monitoring of AI systems.",
  inputs: [["text", "Message text"], ["cats", "List of team categories"], ["pass", "Student passwords"], ["photo", "Student photos"]],
  needed: ["text", "cats"],
  outputs: [["both", "Team category and confidence score"], ["cat", "Team category only"], ["grade", "A grade for the student"]],
  outputScore: { both: 15, cat: 8, grade: 0 },
  limits: [["wrong", "It can misclassify unclear messages"], ["new", "New topics or writing styles can reduce quality"], ["never", "None: AI output is always correct"]],
  before: [["get", "clean"], ["clean", "classify"], ["classify", "confidence"], ["confidence", "human"], ["human", "route"]],
  why: ["Use only what the task needs. Extra personal data adds risk.", "Prepare data first, check the AI result, and keep a person in charge of doubtful or important decisions.", "The output should let people judge and check the result."],
  steps: { get: "Receive the message", clean: "Remove unneeded personal data", classify: "Classify the topic", confidence: "Check the confidence score", human: "Send uncertain cases to a person", route: "Route to a team", monitor: "Log errors and monitor quality", auto: "Auto-reply with final decisions, no review" },
  render(box) {
    box.innerHTML = UI.group("inputs", "Inputs the system needs", this.inputs) +
      `<fieldset><legend>Workflow steps</legend><div class="actions" id="pool">${UI.shuffle(Object.entries(this.steps)).map(([k, v]) => `<button type="button" class="btn btn-secondary" data-add="${k}">Add: ${v}</button>`).join("")}</div><ol class="flow" aria-live="polite"></ol></fieldset>` +
      UI.select("output", "Expected output", this.outputs) +
      UI.group("limits", "Real limitations to plan for", this.limits);
    const flow = box.querySelector(".flow"), order = [];
    const draw = () => {
      flow.innerHTML = order.map((k, i) => `<li><span>${i + 1}. ${this.steps[k]}</span> ${[["up", "Up"], ["down", "Down"], ["del", "Remove"]].map(([a, t]) => `<button type="button" data-act="${a}" data-i="${i}" data-key="${k}" aria-label="${t}: ${this.steps[k]}">${t}</button>`).join("")}</li>`).join("");
      box.querySelectorAll("[data-add]").forEach((b) => { b.disabled = order.includes(b.dataset.add); });
    };
    box.onclick = (event) => {
      const b = event.target.closest("button");
      if (!b) return;
      const i = Number(b.dataset.i);
      if (b.dataset.add) order.push(b.dataset.add);
      if (b.dataset.act === "del") order.splice(i, 1);
      const j = b.dataset.act === "up" ? i - 1 : b.dataset.act === "down" ? i + 1 : -1;
      if (j >= 0 && j < order.length) [order[i], order[j]] = [order[j], order[i]];
      draw();
      const at = b.dataset.act === "del" ? Math.min(i, order.length - 1) : b.dataset.act ? Math.max(0, Math.min(j, order.length - 1)) : order.length - 1;
      const same = flow.querySelector(`[data-i="${at}"][data-act="${b.dataset.act || "up"}"]`);
      (same || box.querySelector("[data-add]:not(:disabled)")).focus();
    };
    this.order = order;
  },
  evaluate(box, data) {
    const inputs = data.getAll("inputs"), limits = data.getAll("limits"), o = this.order;
    if (!inputs.length || o.length < 3 || !data.get("output") || !limits.length) return "Choose inputs, at least three steps, an output and limitations.";
    const kept = this.before.filter(([a, b]) => o.includes(a) && o.includes(b) && o.indexOf(a) < o.indexOf(b)).length;
    return [
      UI.check("Inputs", UI.picks(inputs, this.needed, 20), 20, this.why[0]),
      UI.check("Step order and safety", Math.max(0, kept * 8 - (o.includes("auto") ? 20 : 0)), 40, this.why[1]),
      UI.check("Monitoring", o.includes("monitor") ? 10 : 0, 10, "Logging errors shows when quality drops."),
      UI.check("Output", this.outputScore[data.get("output")], 15, this.why[2]),
      UI.check("Limitations", UI.picks(limits, ["wrong", "new"], 15), 15, "AI can be wrong, especially on unfamiliar input.")
    ];
  }
};
