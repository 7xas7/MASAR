SIMULATIONS.mobile = [
  Kit.task({
    scenario: "You are laying out the home screen of a simple habit app.", objective: "Put each element where a phone user expects it.",
    instructions: "Choose a zone for every element.", learn: "Study mobile layout conventions and thumb reach.",
    parts: [Kit.assign("screen", "Screen layout", { title: "Screen title", list: "List of habits", add: "Add habit button", tabs: "Tab bar", popup: "Full-screen advert on launch" }, [["top", "Top"], ["middle", "Middle"], ["bottom", "Bottom"], ["out", "Leave out"]], { title: ["top"], list: ["middle"], add: ["bottom"], tabs: ["bottom"], popup: ["out"] }, 100, "Titles sit at the top, content in the middle and frequent actions within thumb reach.")]
  }),
  Workspace({
    scenario: "The app has a Home screen and a Settings screen.", objective: "Switch between screens.",
    instructions: "Clicking #go-settings must show #settings and hide #home. Clicking #go-home must do the reverse.",
    learn: "Learn how apps manage screens and navigation state.", hints: ["Write one function: show(id).", "element.hidden = true hides a screen."],
    starter: { html: `<section id="home"><h2>Home</h2><button id="go-settings">Settings</button></section>\n<section id="settings" hidden><h2>Settings</h2><button id="go-home">Back</button></section>`, css: `button { min-height: 44px; }`, js: `// Add the navigation` },
    checks: [{ key: "forward", label: "Opens Settings", max: 50, why: "Only one screen should be visible." }, { key: "back", label: "Returns Home", max: 50, why: "Users need a clear way back." }],
    tests(t) {
      const home = t.$("#home"), set = t.$("#settings");
      t.$("#go-settings").click(); const forward = t.shown(set) && !t.shown(home);
      t.$("#go-home").click();
      return { forward, back: forward && t.shown(home) && !t.shown(set) };
    }
  }),
  Workspace({
    scenario: "Users report that the water-tracking app counts wrongly.", objective: "Find and fix the logic bugs.",
    instructions: "#add must add one glass, #remove must take one away but never go below 0, and #message must say \"Goal reached\" only from 8 glasses.",
    learn: "Practice debugging and testing edge cases.", hints: ["Check the data type: \"1\" + 1 is not 2.", "Math.max(0, value) sets a floor.", "Compare >= and >."],
    starter: { html: `<p>Glasses: <span id="count">0</span></p>\n<button id="add">Add</button> <button id="remove">Remove</button>\n<p id="message"></p>`, css: `button { min-height: 44px; }`,
      js: `let count = "0";\nconst show = () => {\n  document.querySelector("#count").textContent = count;\n  document.querySelector("#message").textContent = count > 8 ? "Goal reached" : "";\n};\ndocument.querySelector("#add").onclick = () => { count = count + 1; show(); };\ndocument.querySelector("#remove").onclick = () => { count = count - 1; show(); };` },
    checks: [{ key: "add", label: "Adds correctly", max: 35, why: "Numbers must be stored as numbers." }, { key: "floor", label: "Never below zero", max: 30, why: "Impossible values confuse users." }, { key: "goal", label: "Goal at 8", max: 35, why: "Boundary values are where bugs hide." }],
    tests(t) {
      const click = (s, n) => { for (let i = 0; i < n; i++) t.$(s).click(); };
      const count = () => t.$("#count").textContent.trim(), msg = () => t.$("#message").textContent.includes("Goal reached");
      click("#add", 2); const add = count() === "2";
      click("#remove", 4); const floor = add && count() === "0";
      click("#add", 7); const early = msg(); click("#add", 1);
      return { add, floor, goal: add && !early && msg() };
    }
  }),
  Workspace({
    scenario: "Capstone: build a task manager prototype for phones.", objective: "Add, show, complete and remove tasks.",
    instructions: "Use input #new-task, button #add and list #tasks. Each task is an li with its text, a checkbox (checked = done, give the li the class done) and a button with the class delete. Ignore empty tasks.",
    learn: "Next, study saving data and native app frameworks.", hints: ["document.createElement('li') makes a task.", "li.classList.toggle('done', checkbox.checked)", "button.onclick = () => li.remove()"],
    starter: { html: `<h1>My tasks</h1>\n<input id="new-task" aria-label="New task">\n<button id="add">Add</button>\n<ul id="tasks"></ul>`, css: `/* Make it comfortable on a phone */`, js: `// Build your app` },
    checks: [{ key: "add", label: "Adds tasks and ignores empty ones", max: 25, why: "Input should be validated." }, { key: "done", label: "Completes tasks", max: 25, why: "State must be visible." }, { key: "remove", label: "Removes tasks", max: 25, why: "Users control their list." }, { key: "usable", label: "Fits phones with 44px controls", max: 25, why: "Touch targets must be comfortable." }],
    tests(t) {
      const input = t.$("#new-task"), button = t.$("#add"), items = () => t.$$("#tasks li");
      button.click(); const none = items().length === 0;
      input.value = "Read"; button.click(); input.value = "Walk"; button.click();
      const add = none && items().length === 2 && items()[0].textContent.includes("Read");
      const box = items()[0]?.querySelector('input[type="checkbox"]');
      box?.click(); const done = !!box && items()[0].classList.contains("done") && !items()[1].classList.contains("done");
      const usable = add && t.fits() && [input, button, ...t.$$("#tasks .delete")].every((el) => el.getBoundingClientRect().height >= 44);
      items()[0]?.querySelector(".delete")?.click();
      return { add, done, usable, remove: add && items().length === 1 && items()[0].textContent.includes("Walk") };
    }
  })
];
