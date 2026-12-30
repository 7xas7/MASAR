// Helpers shared by all simulations
const SIMULATIONS = {};
const UI = {
  // Random order, so the right answer has no fixed position
  shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  },
  select: (name, label, options, keepOrder) => `<label class="field">${label}<select name="${name}"><option value="">Choose...</option>${(keepOrder ? options : UI.shuffle(options)).map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></label>`,
  group: (name, legend, options, type = "checkbox") => `<fieldset><legend>${legend}</legend>${UI.shuffle(options).map(([v, t]) => `<label class="option"><input type="${type}" name="${name}" value="${v}"> <span>${t}</span></label>`).join("")}</fieldset>`,
  number: (name, label) => `<label class="field">${label}<input type="number" name="${name}" min="0" step="1"></label>`,
  // A part of a screen or message that the student can mark
  mark: (name, value, text) => `<label class="option mark"><input type="checkbox" name="${name}" value="${value}"> <span>${text}</span></label>`,
  // One scored criterion. why explains the reasoning.
  check: (label, points, max, why) => ({ label, points, max, why }),
  // Right picks earn points, wrong picks cancel them
  picks: (chosen, correct, max) => Math.max(0, Math.round(max * (chosen.filter((v) => correct.includes(v)).length - chosen.filter((v) => !correct.includes(v)).length) / correct.length))
};
