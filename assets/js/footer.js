// Contact details live here only. Edit this object to update every page.
(() => {
  const CONTACT = {
    name: "Ahmed Emad",
    email: "a7medemad7xas@gmail.com",
    social: [
      { label: "Facebook", url: "https://www.facebook.com/share/1X36KZVoJa/?mibextid=wwXIfr", box: 24, path: "M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.69.24 2.69.24v2.97h-1.52c-1.49 0-1.95.93-1.95 1.87v2.28h3.32l-.53 3.49h-2.79V24C19.61 23.09 24 18.1 24 12.07z" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/ahmed-emad-872b84456", box: 24, path: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.13 2.06 2.06 0 010 4.13zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" },
      { label: "GitHub", url: "https://github.com/7xas7", box: 16, path: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" }
    ]
  };

  const footer = document.querySelector(".site-footer .container");
  if (!footer) return;
  footer.insertAdjacentHTML("beforeend", `<div class="contact">
      <a class="email" href="mailto:${CONTACT.email}">${CONTACT.email}</a>
      <ul>${CONTACT.social.map((s) => `<li><a class="social" href="${s.url}" target="_blank" rel="noopener noreferrer" aria-label="${s.label} (opens in a new tab)" title="${s.label}">
        <svg viewBox="0 0 ${s.box} ${s.box}" aria-hidden="true"><path d="${s.path}"/></svg></a></li>`).join("")}</ul>
    </div>
    <p>&copy; ${new Date().getFullYear()} ${CONTACT.name}. MASAR.</p>`);
})();
