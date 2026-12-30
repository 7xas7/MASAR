SIMULATIONS.uiux = {
  scenario: "Patients, many of them older, give up while booking on a clinic's phone screen.",
  objective: "Find the usability problems and choose improvements.",
  instructions: "Inspect the screen, mark real problems, then decide on two redesigns.",
  criteria: "Problem finding (40, wrong picks subtract), form design (30), error message (30). Reasonable alternatives earn partial points.",
  learn: "Study form design, error messages and visible labels.",
  render(box) {
    const m = (value, text) => UI.mark("problems", value, text);
    box.innerHTML = `<fieldset class="mock"><legend>Mark every usability problem on this screen</legend>
      ${m("logo", "City Clinic logo at the top")}${m("long", "14 fields on one page, including \"Favorite color\"")}${m("labels", "Field names shown only as faint placeholder text")}${m("picker", "Calendar picker for the date")}${m("error", "After submitting: \"Error 402. Invalid.\"")}${m("buttons", "Two identical buttons: \"OK\" and \"Go\"")}</fieldset>` +
      UI.group("form", "How should the form change?", [["steps", "Keep only needed fields, in short labelled steps"], ["short", "Keep only needed fields on one labelled page"], ["color", "Keep all fields and add more color"]], "radio") +
      UI.group("message", "Which error message is best?", [["fix", "Next to the field: \"Enter a phone number with 11 digits.\""], ["top", "At the top: \"Please check your phone number.\""], ["popup", "Popup: \"Something went wrong.\""]], "radio");
  },
  evaluate(box, data) {
    const problems = data.getAll("problems"), form = data.get("form"), message = data.get("message");
    if (!problems.length || !form || !message) return "Mark at least one problem and answer both design decisions.";
    return [
      UI.check("Identifying problems", UI.picks(problems, ["long", "labels", "error", "buttons"], 40), 40, "Length, missing labels, vague errors and unclear buttons block the task. A logo and a date picker do not by themselves."),
      UI.check("Form design", { steps: 30, short: 30, color: 0 }[form], 30, "Removing unneeded fields reduces effort. Steps or a single labelled page can both work."),
      UI.check("Error message", { fix: 30, top: 15, popup: 0 }[message], 30, "A good error says where the problem is and how to fix it.")
    ];
  }
};
