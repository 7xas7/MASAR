SIMULATIONS.security = {
  scenario: "A colleague at a fictional company clicked an email link and typed their password.",
  objective: "Spot the warning signs, judge the risk and protect the account.",
  instructions: "Read the evidence, then report your findings.",
  criteria: "Warning signs (40), risk level (20), response plan (40). Unhelpful or harmful picks subtract.",
  learn: "Study phishing awareness, multi-factor authentication and incident reporting.",
  render(box) {
    const m = (value, text) => UI.mark("signs", value, text);
    box.innerHTML = `<fieldset class="mock"><legend>Mark every warning sign in this evidence</legend>
      ${m("it", "From: IT Support")}${m("domain", "&lt;help@examp1e-support.test&gt;")}${m("urgent", "Subject: URGENT: account closes in 1 hour")}${m("password", "\"Confirm your password using the link below.\"")}${m("thanks", "\"Thank you, IT Support.\"")}${m("device", "Account activity: new sign-in from an unknown device, 10 minutes later")}</fieldset>` +
      UI.select("risk", "Risk level", [["low", "Low"], ["medium", "Medium"], ["high", "High"]], true) +
      UI.group("actions", "What should happen now?", [["reset", "Change the password from the official site and end other sessions"], ["mfa", "Turn on multi-factor authentication"], ["report", "Report to the real IT team"], ["warn", "Warn colleagues about the email"], ["reply", "Reply to ask the sender if it is real"], ["hide", "Delete the email and tell no one"]]);
  },
  evaluate(box, data) {
    const signs = data.getAll("signs"), actions = data.getAll("actions"), risk = data.get("risk");
    if (!signs.length || !actions.length || !risk) return "Mark warning signs, choose a risk level and pick actions.";
    return [
      UI.check("Warning signs", UI.picks(signs, ["domain", "urgent", "password", "device"], 40), 40, "Look-alike domains, urgency, password requests and unknown sign-ins matter. Polite words and a display name prove nothing."),
      UI.check("Risk level", { high: 20, medium: 10, low: 0 }[risk], 20, "A typed password plus an unknown sign-in suggests the account may be compromised."),
      UI.check("Response plan", UI.picks(actions, ["reset", "mfa", "report", "warn"], 40), 40, "Secure the account and tell the right people. Replying or hiding it increases risk.")
    ];
  }
};
