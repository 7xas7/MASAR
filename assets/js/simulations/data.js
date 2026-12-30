SIMULATIONS.data = {
  scenario: "A student center must decide which weekly workshop needs more space. Each room holds 35.",
  objective: "Use the attendance data to reach a supported conclusion.",
  instructions: "Calculate from the table, then choose the best conclusion.",
  criteria: "Total (20), average (25), growth comparison (25), conclusion (30).",
  learn: "Practice totals, averages, trends and the difference between a pattern and its cause.",
  render(box) {
    box.innerHTML = `<div class="preview"><table><caption>Attendance per week</caption><tr><th>Workshop</th><th>Week 1</th><th>Week 2</th><th>Week 3</th><th>Week 4</th></tr>
      <tr><th>Coding</th><td>18</td><td>22</td><td>27</td><td>33</td></tr><tr><th>Design</th><td>30</td><td>28</td><td>29</td><td>29</td></tr><tr><th>Robotics</th><td>15</td><td>14</td><td>16</td><td>15</td></tr></table></div>` +
      UI.number("total", "Total Coding attendance") + UI.number("average", "Average Design attendance per week") +
      UI.select("growth", "Which grew most from week 1 to week 4?", [["design", "Design"], ["coding", "Coding"], ["robotics", "Robotics"]]) +
      UI.select("conclusion", "Best conclusion", [["space", "Coding rose every week and is near capacity; plan extra space and keep monitoring"], ["total", "Design has the highest total, so it needs extra space"], ["cause", "Coding grew because its teacher is better"], ["drop", "Robotics students dislike the workshop"]]);
  },
  evaluate(box, data) {
    if (["total", "average", "growth", "conclusion"].some((n) => !data.get(n))) return "Answer all four questions.";
    return [
      UI.check("Coding total", Number(data.get("total")) === 100 ? 20 : 0, 20, "18 + 22 + 27 + 33 = 100."),
      UI.check("Design average", Number(data.get("average")) === 29 ? 25 : 0, 25, "(30 + 28 + 29 + 29) / 4 = 29."),
      UI.check("Growth", data.get("growth") === "coding" ? 25 : 0, 25, "Coding rose by 15; Design fell by 1 and Robotics did not change."),
      UI.check("Conclusion", { space: 30, total: 10, cause: 0, drop: 0 }[data.get("conclusion")], 30, "Design's total is highest but stable. Coding is approaching the limit. The data shows no causes or opinions.")
    ];
  }
};
