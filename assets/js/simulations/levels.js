// Levels 2-4 of UI/UX, Marketing, Cybersecurity, Data and AI
(() => {
  const note = (...lines) => `<div class="mock">${lines.map((l) => `<p>${l}</p>`).join("")}</div>`;
  const T = (scenario, objective, instructions, learn, show, parts, wire) => Kit.task({ scenario, objective, instructions, learn, show, parts, wire });
  const set = (id, two, three, four) => { SIMULATIONS[id] = [SIMULATIONS[id], two, three, four]; };

  // ---------- UI/UX: flow, wireframe, full design ----------
  set("uiux",
    T("A food app loses new users during sign-up.", "Design a shorter user flow.", "Add the steps a new user needs and order them. Leave out what blocks them.", "Study user flows and delayed sign-up.", "",
      [Kit.order("flow", "User flow", { browse: "Browse food", cart: "Add to cart", account: "Create account at checkout", pay: "Pay", done: "See order confirmation", survey: "Long survey before browsing", force: "Forced account before browsing" }, [["browse", "cart"], ["cart", "account"], ["account", "pay"], ["pay", "done"]], ["survey", "force"], 100, "People should see value first; create the account only when it is needed.")]),
    T("A clinic app needs a new home screen for patients with an upcoming visit.", "Build a wireframe.", "Choose where each element belongs on a phone screen.", "Study visual hierarchy and thumb-friendly layout.", note("Research: most patients open the app to check or change their next visit."),
      [Kit.assign("wire", "Place the elements", { visit: "Next appointment details", book: "Primary button: Change visit", menu: "Main navigation", news: "Clinic advertising banner" }, [["top", "Top"], ["middle", "Middle"], ["bottom", "Bottom"], ["out", "Leave out"]], { visit: ["top"], book: ["middle", "bottom"], menu: ["bottom", "top"], news: ["out"] }, 100, "Lead with what users came for, keep actions reachable and remove distractions.")]),
    T("Capstone: design an app that helps students borrow library books.", "Go from user needs to a usable design.", "Work through needs, flow and wireframe, then explain your usability decisions.", "Practice testing your design with real users.", note("Interviews: students do not know if a book is available; they forget due dates; queues at the desk are long."),
      [Kit.mark("needs", "User needs", [["avail", "See availability"], ["remind", "Due date reminders"], ["reserve", "Reserve before visiting"], ["chat", "Social chat with strangers"]], ["avail", "remind", "reserve"], 20, "Needs come from the interviews."),
       Kit.order("flow", "Borrowing flow", { search: "Search for a book", check: "Check availability", reserve: "Reserve", collect: "Collect with a code", remind: "Get a due date reminder", ads: "Watch an advert" }, [["search", "check"], ["check", "reserve"], ["reserve", "collect"], ["collect", "remind"]], ["ads"], 30, "Each step should depend naturally on the one before."),
       Kit.assign("wire", "Book page wireframe", { title: "Book title and availability", reserve: "Reserve button", back: "Back control", promo: "Pop-up promotion" }, [["top", "Top"], ["middle", "Middle"], ["bottom", "Bottom"], ["out", "Leave out"]], { title: ["top", "middle"], reserve: ["middle", "bottom"], back: ["top"], promo: ["out"] }, 30, "Availability and the main action must be obvious."),
       Kit.text("why", "Usability explanation", 30, 20, "Designers explain how a choice helps the user.")]));

  // ---------- Marketing: calendar, budget, campaign ----------
  const days = [["mon", "Monday"], ["wed", "Wednesday"], ["fri", "Friday"], ["out", "Do not publish"]];
  set("marketing",
    T("A bookstore runs a family reading morning on Saturday.", "Plan the week's content calendar.", "Choose a day for each post. Announce first, then build interest, then remind.", "Study content calendars and campaign timing.", "",
      [Kit.assign("cal", "Content calendar", { announce: "Announcement with date and booking link", story: "Short video: meet the storyteller", last: "Reminder: last places", off: "Unrelated meme" }, days, { announce: ["mon"], story: ["wed"], last: ["fri"], off: ["out"] }, 100, "A campaign tells people, gives a reason to care, then prompts action.")]),
    T("Halfway through a course campaign, sign-ups are behind target.", "Use results to reallocate money.", "Calculate, then plan the second half.", "Study cost per acquisition and A/B testing.", note("Search: spent 300, 30 sign-ups.", "Video: spent 400, 10 sign-ups.", "Email: spent 100, 20 sign-ups."),
      [Kit.num("cpa", "Cost per sign-up for Email", 5, 20, "100 / 20 = 5. Search costs 10 and Video costs 40."),
       Kit.budget("money", "Next budget split", [["search", "Search"], ["video", "Video"], ["email", "Email"]], "video", "email", 40, "Full points need Video at 10 or less and Email, the cheapest per sign-up, at 30 or more."),
       Kit.one("why", "Main lesson", [["sign", "Clicks alone do not show which channel meets the goal"], ["video", "Video is best because it gets attention"], ["stop", "Advertising does not work"]], { sign: 20, video: 0, stop: 0 }, "Judge channels by the campaign goal."),
       Kit.one("next", "Safe next step", [["test", "Shift gradually and monitor cost"], ["all", "Move everything at once"], ["wait", "Change nothing"]], { test: 20, all: 5, wait: 0 }, "Results can change as spending grows.")]),
    T("Capstone: launch a reusable water bottle for students.", "Deliver a complete campaign plan.", "Research: students see campus posters and short videos, care about price, and carry drinks to class.", "Practice linking audience, content and metrics.", "",
      [Kit.one("aud", "Audience", [["students", "Students on your local campus"], ["all", "Everyone online"], ["exec", "Company executives"]], { students: 15, all: 5, exec: 0 }, "A clear audience guides every other choice."),
       Kit.one("goal", "Objective", [["smart", "Sell 100 bottles to students in 30 days"], ["vague", "Become famous"], ["likes", "Get some likes"]], { smart: 15, vague: 0, likes: 0 }, "A good objective can be measured and has a deadline."),
       Kit.mark("channels", "Channels", [["poster", "Campus posters"], ["video", "Short videos"], ["paper", "National newspaper"], ["billboard", "Highway billboard"]], ["poster", "video"], 25, "Use places the audience already sees."),
       Kit.text("post", "Sample post", 20, 25, "A post states the benefit and the next action."),
       Kit.one("kpi", "Success metric", [["sales", "Bottles sold"], ["views", "Video views"], ["followers", "Followers"]], { sales: 20, views: 8, followers: 3 }, "Measure the objective itself.")]));

  // ---------- Cybersecurity ----------
  const logs = Kit.table("rows", ["Time", "Account", "Event", "Location"], [["09:05", "dina", "Sign-in success", "Office"], ["02:10", "amal", "30 failed sign-ins", "Unknown"], ["02:14", "amal", "Sign-in success", "Unknown"], ["10:30", "badr", "Password changed by user", "Office"], ["02:20", "amal", "Large file download", "Unknown"], ["02:30", "badr", "25 failed sign-ins", "Unknown"]], 1);
  set("security",
    null, // Level 2 is the network lab (lab.js)
    T("Alerts arrive overnight at a fictional company. Staff work 9 to 5 from the office.", "Find the suspicious events and respond.", "Filter and sort the log, mark suspicious rows, then order your response.", "Study log review and incident response.", logs.html,
      [Kit.markRows("rows", "Suspicious events", [1, 2, 4, 5], 50, "Off-hours activity from unknown places and repeated failures stand out. Office activity by users is normal."),
       Kit.order("plan", "Incident response", { contain: "Suspend amal and end sessions", keep: "Preserve the logs", reset: "Verify the owner and reset the password", review: "Review what was downloaded", mfa: "Require multi-factor authentication", wipe: "Delete the logs" }, [["contain", "reset"], ["keep", "review"], ["contain", "review"], ["reset", "mfa"]], ["wipe"], 50, "Contain first, keep evidence, then recover and harden.")], logs.wire),
    T("Capstone: a small fictional school asks you for a security improvement plan.", "Identify, prioritize and treat risks.", "Audit notes are below.", "Study risk assessment: likelihood and impact.", note("A login alert shows the admin account used at 3 a.m.", "An email asks staff to confirm the admin password urgently.", "Staff share one admin password.", "Student records have no backup.", "Office computers miss updates.", "The guest Wi-Fi can reach office computers.", "The office walls need paint."),
      [Kit.mark("signs", "Suspicious indicators", [["night", "Admin login at 3 a.m."], ["mail", "Urgent request to confirm a password"], ["paint", "Old paint on the walls"], ["guest", "Visitors ask for the guest Wi-Fi"]], ["night", "mail"], 15, "Unusual sign-in times and urgent password requests need investigation."),
       Kit.mark("risks", "Security risks", [["pass", "Shared admin password"], ["backup", "No backups"], ["update", "Missing updates"], ["wifi", "Guest Wi-Fi reaches office computers"], ["paint", "Old paint"]], ["pass", "backup", "update", "wifi"], 20, "A security risk can harm data or systems."),
       Kit.assign("impact", "Potential impact", { pass: "Someone misuses the shared admin password", backup: "The records computer fails with no backup", paint: "Paint peels further" }, [["high", "High"], ["low", "Low"]], { pass: ["high"], backup: ["high"], paint: ["low"] }, 15, "Impact is about what would be lost or exposed."),
       Kit.order("priority", "Priority order", { pass: "Give each admin an account with MFA", backup: "Back up records and test restoring", wifi: "Separate guest Wi-Fi", update: "Schedule updates", paint: "Repaint walls" }, [["pass", "update"], ["backup", "update"], ["wifi", "update"]], ["paint"], 25, "Act first where impact is highest and exposure is direct."),
       Kit.assign("measure", "Match each risk to a control type", { a: "Multi-factor authentication", b: "Tested backups", c: "Network separation" }, [["prevent", "Prevents unauthorized access"], ["recover", "Recovers lost data"], ["limit", "Limits how far a problem spreads"]], { a: ["prevent"], b: ["recover"], c: ["limit"] }, 15, "Different controls protect in different ways."),
       Kit.text("why", "Reasoning for your first priority", 20, 10, "A plan must explain why it starts somewhere.")]));

  // ---------- Data ----------
  const orders = Kit.table("bad", ["Order", "Day", "Item", "Price"], [["101", "Mon", "Juice", "20"], ["102", "Mon", "Sandwich", "40"], ["102", "Mon", "Sandwich", "40"], ["103", "Tue", "Juice", "20"], ["104", "Tue", "Sandwich", "-40"], ["105", "Tue", "Juice", "20"]], 1);
  const months = ["Jan", "Feb", "Mar", "Apr"], sales = { "Juice sales": [120, 135, 160, 190], "Sandwich sales": [200, 195, 205, 200] };
  set("data",
    T("A school cafe's order list has mistakes.", "Clean the data before summarizing it.", "Mark the rows to remove, then total the clean data. Order numbers are unique and prices cannot be negative.", "Practice data cleaning and validation.", orders.html,
      [Kit.markRows("bad", "Rows to remove", [2, 4], 50, "A repeated order and a negative price would distort totals."), Kit.num("total", "Total of the clean rows", 100, 50, "20 + 40 + 20 + 20 = 100.")], orders.wire),
    T("The cafe owner asks how juice sales changed from January to April.", "Show the trend with a suitable chart.", "Build the chart, then answer.", "Study which chart fits which question.", note("Juice: 120, 135, 160, 190.", "Sandwiches: 200, 195, 205, 200."),
      [Kit.chart("c", months, sales, { type: "line", series: "Juice sales" }, 60, "A line shows change over time; the question is about juice."), Kit.one("say", "Conclusion", [["up", "Juice sales rose each month"], ["heat", "Hot weather caused the rise"], ["best", "Juice outsells sandwiches"]], { up: 40, heat: 0, best: 0 }, "Say only what the numbers show.")]),
    T("Capstone: report on library visits for the manager.", "Analyze, visualize and conclude.", "Visits: Jan 300, Feb 360, Mar 420, Apr 180. April had a two-week closure.", "Practice reporting limits along with findings.", "",
      [Kit.num("total", "Total visits", 1260, 20, "300 + 360 + 420 + 180 = 1260."), Kit.num("avg", "Average monthly visits", 315, 20, "1260 / 4 = 315."),
       Kit.chart("c", months, { Visits: [300, 360, 420, 180], "Month number": [1, 2, 3, 4] }, { type: "line", series: "Visits" }, 30, "Visits over time are clearest as a line."),
       Kit.one("say", "Best conclusion", [["fair", "Visits rose until March; April is not comparable because of the closure"], ["drop", "Students stopped liking the library"], ["avg", "Every month had about 315 visits"]], { fair: 15, drop: 0, avg: 0 }, "Context changes what a number means."),
       Kit.text("report", "Recommendation to the manager", 25, 15, "A report ends with a useful next step.")]));

  // ---------- AI ----------
  const blocks = [["role", "You sort school help desk messages."], ["cats", "Use only: IT, Library, Admin."], ["format", "Reply with the category and confidence."], ["unsure", "If unsure, answer REVIEW."], ["private", "Never repeat personal details."], ["guess", "Always sound certain, even when guessing."]];
  const tryPrompt = (box) => {
    const out = box.querySelector("[data-try]");
    box.addEventListener("change", () => {
      const has = (v) => !!box.querySelector(`input[value="${v}"]:checked`);
      const answer = (cat, person) => `${has("cats") ? cat : "Some team, maybe"}${has("format") ? " (confidence: high)" : ""}${person && !has("private") ? " for Omar, phone 0100..." : ""}`;
      const vague = has("guess") ? "IT, definitely!" : has("unsure") ? "REVIEW" : "IT?";
      out.innerHTML = `<p>"My Wi-Fi fails": ${answer("IT")}</p><p>"I am Omar, 0100..., renew my book": ${answer("Library", true)}</p><p>"It is broken": ${vague}</p>`;
    });
  };
  const ai = SIMULATIONS.ai;
  set("ai",
    T("The help desk wants a prompt for sorting messages.", "Write a clear, safe prompt from instruction blocks.", "Tick blocks and watch the simulated test. This is a rule-based imitation, not a real AI.", "Study clear instructions, output formats and fallbacks.", `<div class="mock" aria-live="polite" data-try><p>Tick a block to test your prompt.</p></div>`,
      [Kit.mark("p", "Prompt instructions", blocks, ["role", "cats", "format", "unsure", "private"], 100, "Good prompts set the task, limits, format and what to do when unsure.")], tryPrompt),
    { ...ai, scenario: "A scholarship team wants help organizing applications. Decisions affect students' futures.", objective: "Support reviewers without replacing their judgment.", criteria: "Inputs (20), step order (40), monitoring (10), output (15), limitations (15). Unsafe steps cost 20.",
      inputs: [["form", "Application answers"], ["rules", "Published eligibility rules"], ["photo", "Applicant photos"], ["social", "Applicants' social media"]], needed: ["form", "rules"],
      outputs: [["both", "Summary linked to evidence, with missing items flagged"], ["cat", "Summary only"], ["grade", "Automatic accept or reject"]],
      limits: [["wrong", "Summaries can omit or distort information"], ["new", "Outcomes can be biased across groups"], ["never", "Automation is always neutral"]],
      steps: { get: "Receive the application", clean: "Hide details not needed for eligibility", classify: "Check for missing documents", confidence: "Summarize with links to evidence", human: "Reviewer verifies and decides", route: "Explain the result and allow appeal", monitor: "Audit errors and bias", auto: "Automatically reject low scores" } },
    T("Capstone: a school bus service gets repeated questions about late buses.", "Design and evaluate a complete AI solution.", "Choose inputs and output, build the workflow, then state its limits.", "Practice planning for wrong or missing data.", "",
      [Kit.one("problem", "Problem definition", [["clear", "Parents cannot get reliable, timely late-bus updates, so staff answer the same calls"], ["tool", "The school does not have a chatbot"], ["vague", "Buses are a problem"]], { clear: 10, tool: 0, vague: 3 }, "Define who is affected and what goes wrong before choosing a tool."),
       Kit.mark("in", "Inputs", [["question", "Parent's question"], ["live", "Live bus status"], ["routes", "Route timetable"], ["health", "Children's health records"]], ["question", "live", "routes"], 10, "Use what answering needs and nothing sensitive."),
       Kit.one("out", "Output", [["cited", "Answer with the status time, or a staff handoff"], ["guess", "A confident estimate even with no data"], ["yes", "Yes or no only"]], { cited: 10, guess: 0, yes: 3 }, "Users need to know how fresh the information is."),
       Kit.order("steps", "Workflow", { get: "Receive question", find: "Look up route and status", check: "Check data is recent", write: "Draft answer", hand: "Hand off uncertain cases", log: "Log and review errors", promise: "Promise an arrival time" }, [["get", "find"], ["find", "check"], ["check", "write"], ["check", "hand"], ["write", "log"]], ["promise"], 40, "Check the data before answering and keep a human fallback."),
       Kit.text("limits", "Limitations and how you would test them", 30, 30, "Every AI solution needs stated limits and a test plan.")]));
})();
