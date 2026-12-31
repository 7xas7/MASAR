// Frontend Developer: four levels, all using HTML, CSS and JavaScript
SIMULATIONS.frontend = [
  Workspace({
    scenario: "A profile card is already built, but it has a few problems.",
    objective: "Read ready HTML and CSS, then edit them.",
    instructions: "Change only what is there: 1) In the HTML, replace \"Your Name\" with a name. 2) In the CSS, make the button text readable. 3) Make the button at least 44px tall. 4) Make the card fit a phone screen. Press Run to see each change. The JavaScript already works.",
    learn: "Practice reading HTML elements and changing CSS values.",
    hints: ["The heading is inside the h2 tags.", "White text needs a dark background.", "Look at the height of the button.", "A fixed width of 500px is wider than a phone. Try max-width: 100%."],
    locked: ["js"],
    starter: {
      html: `<div class="card">\n  <h2>Your Name</h2>\n  <p id="details" hidden>I am learning frontend development.</p>\n  <button id="toggle" type="button">Show details</button>\n</div>`,
      css: `.card {\n  box-sizing: border-box;\n  width: 500px;\n  padding: 16px;\n  border: 1px solid #999999;\n}\n\nbutton {\n  height: 20px;\n  background: #dddddd;\n  color: #ffffff;\n}`,
      js: `const button = document.querySelector("#toggle");\nconst details = document.querySelector("#details");\n\nbutton.addEventListener("click", () => {\n  details.hidden = !details.hidden;\n});`
    },
    checks: [
      { key: "name", label: "Heading changed", max: 25, why: "Text content lives in the HTML." },
      { key: "readable", label: "Readable button text", max: 25, why: "Text needs a contrast of 4.5:1 or more." },
      { key: "tall", label: "Button easy to tap", max: 25, why: "Touch targets should be at least 44px tall." },
      { key: "fits", label: "Card fits a phone", max: 25, why: "Fixed widths cause sideways scrolling." }
    ],
    tests(t) {
      const h = t.$("h2"), b = t.$("#toggle"), card = t.$(".card");
      const text = h ? h.textContent.trim() : "";
      return {
        name: text.length > 1 && text !== "Your Name",
        readable: !!b && t.shown(b) && t.contrast(b) >= 4.5,
        tall: !!b && b.getBoundingClientRect().height >= 44,
        fits: !!card && t.shown(card) && t.fits()
      };
    }
  }),
  Workspace({
    scenario: "The club website has a menu that is almost finished.",
    objective: "Edit ready HTML and CSS to make the menu responsive.",
    instructions: "Change only what is needed: 1) In the HTML, add a third link by copying a list line. 2) In the CSS, hide the list on phones until Menu is clicked. 3) Make the wide-screen rule start at 600px. 4) Make the link color readable. The JavaScript already works.",
    learn: "Study display, media queries and color contrast.",
    hints: ["Copy one <li>...</li> line and change its text.", "In the first ul rule, change display: flex to display: none.", "Look at the number inside @media.", "A darker color such as #222222 is easy to read."],
    locked: ["js"],
    starter: {
      html: `<nav>\n  <button id="menu" type="button" aria-expanded="false">Menu</button>\n  <ul>\n    <li><a href="#">Home</a></li>\n    <li><a href="#">Activities</a></li>\n  </ul>\n</nav>`,
      css: `ul {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\nul.open {\n  display: flex;\n}\n\na {\n  color: #bbbbbb;\n}\n\n@media (min-width: 2000px) {\n  #menu { display: none; }\n  ul { display: flex; flex-direction: row; }\n}`,
      js: `const button = document.querySelector("#menu");\nconst list = document.querySelector("ul");\n\nbutton.addEventListener("click", () => {\n  const isOpen = list.classList.toggle("open");\n  button.setAttribute("aria-expanded", String(isOpen));\n});`
    },
    checks: [
      { key: "links", label: "Third link added", max: 25, why: "Each menu item is a list item with a link." },
      { key: "phone", label: "Closed on phones, opens with Menu", max: 25, why: "A closed menu leaves room for the content." },
      { key: "desktop", wide: true, label: "Full menu on wide screens", max: 25, why: "A media query changes the layout when there is room." },
      { key: "readable", label: "Readable links", max: 25, why: "Light gray on white is hard to read." }
    ],
    tests(t) {
      const links = t.$$("nav ul li a"), b = t.$("#menu");
      const all = () => links.length > 0 && links.every(t.shown);
      const desktop = innerWidth >= 600 && all() && !t.shown(b);
      const closed = links.length > 0 && !links.some(t.shown);
      b?.click();
      return {
        links: links.length >= 3 && links.every((a) => a.textContent.trim()),
        phone: closed && all(),
        desktop,
        readable: links.length > 0 && links.every((a) => t.contrast(a) >= 4.5)
      };
    }
  }),
  Workspace({
    scenario: "A portfolio team wants visitors to filter projects by type, on any screen.",
    objective: "Build a responsive, filterable gallery.",
    instructions: "Show at least 4 .item cards, each with data-type web or design. The buttons with data-filter (all, web, design) must show the matching cards. One column on phones, two or more on wide screens, with no sideways scrolling.",
    learn: "Practice CSS Grid, data attributes and looping over elements.",
    hints: ["grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));", "item.dataset.type gives the value of data-type.", "item.hidden = filter !== 'all' && item.dataset.type !== filter; (check that your CSS does not override hidden)"],
    starter: {
      html: `<button type="button" data-filter="all">All</button>\n<button type="button" data-filter="web">Web</button>\n<button type="button" data-filter="design">Design</button>\n\n<div class="gallery">\n  <article class="item" data-type="web"><h3>School site</h3></article>\n  <article class="item" data-type="design"><h3>Poster</h3></article>\n  <!-- Add two more -->\n</div>`,
      css: `.item { border: 1px solid #999; padding: 12px; }`,
      js: `const buttons = document.querySelectorAll("[data-filter]");\nconst items = document.querySelectorAll(".item");\n\n// Filter the cards`
    },
    checks: [
      { key: "filter", label: "Web filter shows only web projects", max: 30, why: "The logic must compare each card with the chosen type." },
      { key: "design", label: "Design filter works", max: 15, why: "Good code works for every value, not one special case." },
      { key: "all", label: "All restores every card", max: 15, why: "Users need a way back." },
      { key: "phone", label: "One column on phones, no overflow", max: 20, why: "Narrow screens need a single readable column." },
      { key: "cols", wide: true, label: "Several columns on wide screens", max: 20, why: "Layouts should use the space available." }
    ],
    tests(t) {
      const items = t.$$(".item"), enough = items.length >= 4;
      const phone = enough && t.columns(".item") === 1 && t.fits();
      const cols = enough && t.columns(".item") >= 2 && t.fits();
      const only = (type) => {
        t.$(`[data-filter="${type}"]`).click();
        return enough && items.every((i) => t.shown(i) === (i.dataset.type === type)) && items.some(t.shown);
      };
      const filter = only("web"), design = only("design");
      t.$('[data-filter="all"]').click();
      return { filter, design, all: filter && items.every(t.shown), phone, cols };
    }
  }),
  Workspace({
    scenario: "Capstone: a study platform needs its login page. You build it from the beginning.",
    objective: "Create a responsive, accessible login page with JavaScript validation.",
    instructions: "Use an h1 and a form with novalidate. Add #email and #password inputs with labels, and a submit button. On submit, prevent reloading. Show errors in an element with role=\"alert\" (empty fields, invalid email, password under 8 characters). For valid data, show a message in an element with role=\"status\". This is a practice page: it sends nothing anywhere.",
    learn: "Study form semantics, validation messages, focus styles and responsive design.",
    hints: ["<label for=\"email\">Email</label> matches <input id=\"email\">.", "In the submit listener, call event.preventDefault().", "box-sizing: border-box keeps inputs with width: 100% inside the screen.", "Clear both messages at the start of every submit."],
    starter: { html: `<main>\n  <!-- Build your login page -->\n</main>`, css: `/* Your styles */`, js: `// Your validation` },
    checks: [
      { key: "structure", label: "Page structure", max: 15, why: "A heading, form, correct input types and a submit button make a usable page." },
      { key: "labels", label: "Connected labels", max: 15, why: "Labels name each field and enlarge the click area." },
      { key: "responsive", label: "Fits phones with large controls", max: 20, why: "Inputs and buttons should be at least 44px tall without overflow." },
      { key: "readable", label: "Readable button", max: 10, why: "Button text needs contrast of 4.5:1 or more." },
      { key: "empty", label: "Empty form shows an error", max: 15, why: "Users must be told what is missing." },
      { key: "invalid", label: "Bad email and short password rejected", max: 15, why: "Each rule should be checked before accepting." },
      { key: "success", label: "Valid data is accepted", max: 10, why: "Success needs clear feedback and no page reload." }
    ],
    tests(t) {
      const form = t.$("form"), email = t.$("#email"), pass = t.$("#password");
      const button = t.$('form button:not([type="button"]), form input[type="submit"]');
      if (!form || !email || !pass || !button) return {};
      let prevented = false;
      document.addEventListener("submit", (e) => { prevented = e.defaultPrevented; e.preventDefault(); });
      const read = (role) => t.$$(`[role="${role}"]`).filter(t.shown).map((el) => el.textContent.trim()).join("");
      const submit = (e, p) => { email.value = e; pass.value = p; form.requestSubmit(); return { error: read("alert"), ok: read("status") }; };
      const tall = [email, pass, button].every((el) => el.getBoundingClientRect().height >= 44);
      const labelled = [email, pass].every((el) => [...el.labels].some((l) => l.textContent.trim()));
      const rejected = (r) => !!r.error && !r.ok;
      const empty = rejected(submit("", ""));
      const invalid = rejected(submit("student", "longpassword")) && rejected(submit("a@b.com", "123"));
      const good = submit("student@example.com", "longpassword");
      return {
        structure: !!t.$("h1") && email.type === "email" && pass.type === "password",
        labels: labelled, responsive: tall && t.fits(), readable: t.contrast(button) >= 4.5,
        empty, invalid, success: prevented && !!good.ok && !good.error
      };
    }
  })
];
