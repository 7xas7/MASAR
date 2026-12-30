(() => {
  const T = (info) => Kit.task(info);
  const money = [["price", "Price per month", "number", 0], ["cost", "Cost per customer per month", "number", 0], ["fixed", "Fixed costs per month", "number", 0], ["customers", "Expected customers", "number", 0]];
  const sheet = (v) => `<div class="mock"><p>Revenue: ${v.price * v.customers}</p><p>Total cost: ${v.fixed + v.cost * v.customers}</p><p><strong>Monthly result: ${v.price * v.customers - v.fixed - v.cost * v.customers}</strong></p></div>`;
  const model = (max) => Kit.design("m", money, sheet, [
    { label: "Price covers the cost of serving", max, why: "Each sale must contribute to fixed costs.", test: (v) => v.cost > 0 && v.price > v.cost },
    { label: "Realistic reach", max, why: "Research suggests at most 200 early customers.", test: (v) => v.customers > 0 && v.customers <= 200 },
    { label: "Result is not a loss", max, why: "Revenue must cover fixed and variable costs.", test: (v) => v.fixed > 0 && v.price * v.customers >= v.fixed + v.cost * v.customers }
  ]);
  const notes = Kit.table("rows", ["Person", "Group", "What they said"], [["Ali", "Student", "I missed two deadlines because dates were in five chats"], ["Mona", "Student", "Your app idea sounds cool"], ["Hany", "Teacher", "I repost the same date many times"], ["Nour", "Student", "I keep a paper list and still lose track"], ["Omar", "Student", "I might use it someday"]], 1);
  SIMULATIONS.entrepreneur = [
    T({ scenario: "You noticed students complaining about school life.", objective: "Define a problem worth solving.", instructions: "Separate evidence from opinions and pick a problem statement.", learn: "Study problem interviews.",
      parts: [Kit.mark("e", "Evidence of a real problem", [["missed", "Students missed deadlines last month"], ["work", "Some built their own reminder lists"], ["cool", "A friend says apps are cool"], ["logo", "You already designed a logo"]], ["missed", "work"], 50, "Past behavior is stronger evidence than opinions."),
        Kit.one("s", "Best problem statement", [["good", "Students miss deadlines because dates are scattered"], ["app", "The world needs my app"], ["big", "School is difficult"]], { good: 50, app: 0, big: 10 }, "A good statement names who, what and why, without assuming a solution.")] }),
    T({ scenario: "You interviewed five people about deadlines.", objective: "Read research honestly.", instructions: "Filter and sort the notes. Mark the ones describing a real experience.", learn: "Study interview analysis and bias.", show: notes.html, wire: notes.wire,
      parts: [Kit.markRows("rows", "Real experiences", [0, 2, 3], 60, "Events and current workarounds show a need. Compliments and maybes do not."), Kit.one("n", "Next step", [["test", "Test a simple shared calendar with a few students"], ["build", "Spend all savings on a full app"], ["ignore", "Ignore anyone who was not positive"]], { test: 40, build: 0, ignore: 0 }, "Test the riskiest assumption cheaply.")] }),
    T({ scenario: "Your deadline service needs a business model.", objective: "Make the numbers work.", instructions: "Enter your assumptions. Research suggests no more than 200 customers at the start.", learn: "Study unit economics and break-even.",
      parts: [model(30), Kit.one("risk", "Riskiest assumption to test", [["pay", "That customers will pay this price"], ["color", "Which color they prefer"], ["office", "What the future office looks like"]], { pay: 10, color: 0, office: 0 }, "Revenue depends on willingness to pay.")] }),
    T({ scenario: "Capstone: propose a startup to a school innovation panel.", objective: "Present a focused, testable concept.", instructions: "Write the problem and solution, plan research, build the model and name the risks.", learn: "Practice pitching and running small experiments.",
      parts: [Kit.text("problem", "Problem, audience and solution", 30, 25, "A proposal starts with who has which problem."),
        Kit.mark("r", "Research you would do", [["interview", "Interview the target users about past behavior"], ["alt", "Study existing alternatives"], ["pilot", "Run a small paid pilot"], ["friends", "Ask friends if they like you"]], ["interview", "alt", "pilot"], 25, "Good research can prove you wrong."),
        model(10),
        Kit.text("risks", "Challenges and how you will test them", 20, 20, "Panels expect honest risks.")] })
  ];
})();
