document.documentElement.classList.add("js");

// Mobile navigation
const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector("#nav-menu");

function setMenu(isOpen) {
  menu.classList.toggle("open", isOpen);
  toggle.setAttribute("aria-expanded", String(isOpen));
  toggle.textContent = isOpen ? "Close" : "Menu";
}

toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    toggle.focus();
  }
});

// Mark the current page in the navigation
const page = location.pathname.split("/").pop() || "index.html";
const current = page === "simulation.html" ? "careers.html" : page;
menu.querySelectorAll("a:not(.btn)").forEach((link) => {
  const href = link.getAttribute("href");
  if (href === current || (current === "index.html" && href === "#home")) link.setAttribute("aria-current", "page");
});
