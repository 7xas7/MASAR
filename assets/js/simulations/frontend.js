// Frontend Developer: four levels, all using HTML, CSS and JavaScript
SIMULATIONS.frontend = [
  Workspace({
    scenario: "Your first task in a web team: finish a small profile card.",
    objective: "Use HTML for content, CSS for style and JavaScript for behavior.",
    instructions: "1) Add an h2 with a name. 2) Give the button a background color and a height of at least 44px. 3) Make the button show and hide the details. Press Run to try it.",
    learn: "Practice HTML headings, CSS selectors and JavaScript click events.",
    hints: ["CSS property: min-height.", "element.addEventListener('click', ...) runs code on click.", "element.hidden = !element.hidden flips visibility."],
    starter: {
      html: `<div class="card">\n  <!-- Add your heading here -->\n  <p id="details" hidden>I am learning frontend development.</p>\n  <button id="toggle" type="button">Show details</button>\n</div>`,
      css: `.card { padding: 16px; border: 1px solid #999; }\n\n/* Style the button */`,
      js: `const button = document.querySelector("#toggle");\nconst details = document.querySelector("#details");\n\n// Show or hide the details on click`
    },
    checks: [
      { key: "heading", label: "Heading added", max: 25, why: "Headings tell users and screen readers what a section is about." },
      { key: "style", label: "Button styled and easy to tap", max: 25, why: "CSS controls appearance and touch size." },
      { key: "show", label: "Click shows the details", max: 25, why: "JavaScript responds to what the user does." },
      { key: "hide", label: "Second click hides them", max: 25, why: "A toggle must work in both directions." }
    ],
    tests(t) {
      const h = t.$("h2"), b = t.$("#toggle"), d = t.$("#details");
      const heading = !!h && h.textContent.trim().length > 1;
      const bg = getComputedStyle(b).backgroundColor;
      const style = b.getBoundingClientRect().height >= 44 && !["rgb(239, 239, 239)", "rgba(0, 0, 0, 0)"].includes(bg);
      const before = t.shown(d);
      b.click(); const show = !before && t.shown(d);
      b.click(); const hide = show && !t.shown(d);
      return { heading, style, show, hide };
    }
  }),
  Workspace({
    scenario: "The club website needs a navigation menu that works on phones and computers.",
    objective: "Build a responsive menu with a toggle button.",
    instructions: "Inside nav, put at least 3 links in a ul. Below 600px hide the ul until the Menu button (#menu) is clicked, and update its aria-expanded. From 600px up always show the links.",
    learn: "Study media queries, classList.toggle and aria-expanded.",
    hints: ["Hide the list by default, then show it with a class such as .open.", "@media (min-width: 600px) { ul { display: flex; } }", "button.setAttribute('aria-expanded', String(isOpen))"],
    starter: {
      html: `<nav>\n  <button id="menu" type="button" aria-expanded="false">Menu</button>\n  <!-- Add your list of links -->\n</nav>`,
      css: `/* Phone styles first, then a media query */`,
      js: `const button = document.querySelector("#menu");\n\n// Open and close the menu`
    },
    checks: [
      { key: "semantic", label: "Semantic list of links", max: 20, why: "A nav with a list is announced correctly by screen readers." },
      { key: "closed", label: "Closed on phones at first", max: 20, why: "A closed menu leaves room for the content." },
      { key: "opens", label: "Opens and closes with the button", max: 25, why: "The toggle must be reversible." },
      { key: "aria", label: "aria-expanded matches the state", max: 15, why: "Assistive technology needs to know whether the menu is open." },
      { key: "desktop", wide: true, label: "Links always visible on wide screens", max: 20, why: "Wide screens have room, so no toggle is needed." }
    ],
    tests(t) {
      const links = t.$$("nav ul li a"), b = t.$("#menu");
      const semantic = links.length >= 3;
      const anyShown = () => links.some(t.shown);
      const allShown = () => semantic && links.every(t.shown);
      const desktop = allShown();
      const closed = semantic && !anyShown();
      b.click();
      const open = closed && allShown(), expanded = b.getAttribute("aria-expanded");
      b.click();
      const shut = !anyShown();
      return { semantic, closed, opens: open && shut, aria: expanded === "true" && b.getAttribute("aria-expanded") === "false", desktop: innerWidth >= 600 && desktop };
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
