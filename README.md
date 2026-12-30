# MASAR
**Discover Your Potential. Experience Your Future.**

A frontend-only platform where students explore ten careers through practical simulations. It is not a psychological assessment and does not guarantee career success.

## Features
- Career explorer with search and filters
- Home page: continue where you stopped, categories and a starting-point helper
- Summary message after finishing a career
- 40 simulations: four levels for each career, ending in a final project
- HTML, CSS and JavaScript workspace with sandboxed preview
- Network topology lab with a simplified router command line
- Saved progress, dashboard and printable report

## Careers
Frontend Developer, UI/UX Designer, Digital Marketer, Cybersecurity Specialist, Data Analyst, AI Engineer, Mobile App Developer, Graphic Designer, Game Developer, Entrepreneur.

## Technology
HTML5, CSS3, vanilla JavaScript, LocalStorage, Google Fonts.

## Structure
```
index.html  careers.html  simulation.html  dashboard.html  report.html
assets/css/  style.css, responsive.css
assets/js/   careers.js, structure.js, storage.js, stats.js, app.js, explorer.js,
             simulation.js, dashboard.js, report.js, footer.js, home.js
assets/js/simulations/
  shared.js, kit.js, workspace.js           reusable tools
  frontend, mobile, graphic, game, entrepreneur .js   four levels each
  uiux, marketing, security, data, ai .js   level 1
  levels.js                                 levels 2-4 of those five
  network.js, lab.js                        Cybersecurity level 2
```

## Run
Open the folder in VS Code, right-click `index.html` and choose "Open with Live Server".

## Data
Only `storage.js` uses LocalStorage. `masar.progress` (version 2) holds explored careers, started tasks and attempts, each linked to a permanent task ID. Older data is upgraded and copied to `masar.progress.v1`. `masar.drafts` holds unsubmitted code, written answers and lab settings. Reset removes all MASAR keys.

## Contact details
Edit the `CONTACT` object in `assets/js/footer.js`.

## Known limitations
- Progress stays in one browser on one device.
- Answers and rules are visible in the source, so scores are not proof of skill.
- Written answers are checked for length and variety only. The prompt builder imitates an AI with fixed rules.
- Code checks test only the listed rules. An endless loop in student code may freeze the tab.
- The network lab is not Cisco IOS or Packet Tracer: fixed topology, static routing only, no VLANs or ARP.
- Choice-based answers that were not submitted are lost on refresh. All levels are open from the start.
- Not tested on Firefox, Safari, real phones or screen readers.
