SIMULATIONS.marketing = {
  scenario: "StudyNest is a free study-planner app. Research: university students miss deadlines, watch short videos daily, trust classmates, and rarely read newspapers.",
  objective: "Plan a campaign to get 200 student sign-ups in four weeks.",
  instructions: "Choose an audience, message, two content ideas and a success measure. Split 100 budget units across three channels.",
  criteria: "Audience (20), message (20), content (20), budget fit (25), success measure (15). Different budget mixes can score fully.",
  learn: "Practice linking each decision to audience research and a measurable goal.",
  render(box) {
    box.innerHTML = UI.select("audience", "Audience", [["uni", "University students with many deadlines"], ["all", "Everyone with a phone"], ["pro", "Senior company managers"]]) +
      UI.select("message", "Main message", [["deadline", "Never miss a deadline again"], ["free", "A free planner made for students"], ["tech", "Built with a modern database"]]) +
      UI.group("content", "Pick two content ideas", [["video", "Short videos of real study-week planning"], ["peer", "Classmate ambassadors sharing their plans"], ["press", "A long company press release"], ["banner", "A logo-only banner"]]) +
      `<fieldset><legend>Budget (total 100)</legend>${UI.number("social", "Short-video social ads")}${UI.number("campus", "Campus student groups")}${UI.number("paper", "Newspaper ads")}</fieldset>` +
      UI.select("kpi", "Success measure", [["signups", "Completed student sign-ups"], ["clicks", "Link clicks"], ["likes", "Total likes"]]);
  },
  evaluate(box, data) {
    const content = data.getAll("content");
    const [social, campus, paper] = ["social", "campus", "paper"].map((n) => Number(data.get(n)));
    if (!data.get("audience") || !data.get("message") || !data.get("kpi")) return "Choose an audience, message and success measure.";
    if (content.length !== 2) return "Pick exactly two content ideas.";
    if ([social, campus, paper].some((n) => n < 0) || social + campus + paper !== 100) return "Budget values must be positive and total 100.";
    return [
      UI.check("Audience", { uni: 20, all: 5, pro: 0 }[data.get("audience")], 20, "The research and goal point to university students."),
      UI.check("Message", { deadline: 20, free: 15, tech: 0 }[data.get("message")], 20, "Lead with the problem students have. Being free is a useful supporting point."),
      UI.check("Content", UI.picks(content, ["video", "peer"], 20), 20, "Short video and classmates match their habits and trust."),
      UI.check("Budget fit", paper <= 10 ? 25 : paper <= 30 ? 12 : 0, 25, "Money should go where this audience is; they rarely read newspapers."),
      UI.check("Success measure", { signups: 15, clicks: 7, likes: 0 }[data.get("kpi")], 15, "The goal is sign-ups. Clicks and likes do not prove anyone joined.")
    ];
  }
};
