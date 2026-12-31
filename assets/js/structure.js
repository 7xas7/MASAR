// The plan for all ten careers and four levels.
// Each task has a permanent simId: saved results follow the task, not the level number.
const LEVELS = [
  { number: 1, name: "Introduction" },
  { number: 2, name: "Skill Development" },
  { number: 3, name: "Professional Challenge" },
  { number: 4, name: "Capstone Project" }
];

const CATALOG = (() => {
  // ready: the task exists and can be opened
  const task = (simId, title, ready = false) => ({ simId, title, ready });
  const career = (category, levels) => ({ category, levels });
  return {
    frontend: career("Development", [task("frontend-card-v3", "Edit a profile card", true), task("frontend-menu-v3", "Edit a responsive menu", true), task("frontend-gallery-v2", "Filterable gallery", true), task("frontend-login-v2", "Login page", true)]),
    uiux: career("Design", [task("uiux-clinic-v1", "Clinic booking review", true), task("uiux-flow-v2", "User flow", true), task("uiux-wireframe-v2", "Wireframe", true), task("uiux-app-v1", "App experience design", true)]),
    marketing: career("Business", [task("marketing-studynest-v1", "Student campaign", true), task("marketing-calendar-v2", "Content calendar", true), task("marketing-reallocate-v1", "Budget reallocation", true), task("marketing-campaign-v1", "Full campaign", true)]),
    security: career("Data and Security", [task("security-phishing-v1", "Phishing response", true), task("security-lab-v1", "Network topology lab", true), task("security-logs-v2", "Log investigation", true), task("security-plan-v2", "Defense plan", true)]),
    data: career("Data and Security", [task("data-attendance-v1", "Attendance analysis", true), task("data-cleaning-v2", "Data cleaning", true), task("data-chart-v2", "Chart building", true), task("data-report-v1", "Analysis report", true)]),
    ai: career("Development", [task("ai-sorting-v1", "Message sorting", true), task("ai-prompt-v2", "Prompt builder", true), task("ai-scholarship-v1", "Scholarship review", true), task("ai-solution-v2", "AI solution design", true)]),
    mobile: career("Development", [task("mobile-screen-v1", "Screen layout", true), task("mobile-navigation-v1", "Screen navigation", true), task("mobile-logic-v1", "App logic", true), task("mobile-tasks-v1", "Task app", true)]),
    graphic: career("Design", [task("graphic-color-v1", "Color and contrast", true), task("graphic-type-v1", "Type hierarchy", true), task("graphic-layout-v1", "Promotion layout", true), task("graphic-identity-v1", "Brand identity", true)]),
    game: career("Development", [task("game-movement-v1", "Movement tuning", true), task("game-rules-v1", "Collisions and score", true), task("game-loop-v1", "Game loop repair", true), task("game-2d-v1", "Playable 2D game", true)]),
    entrepreneur: career("Business", [task("venture-problem-v1", "Problem discovery", true), task("venture-research-v1", "Customer research", true), task("venture-model-v1", "Business model", true), task("venture-proposal-v1", "Startup proposal", true)])
  };
})();

// Tasks used by version 1 data, in level order. Never change this list.
const LEGACY_TASKS = {
  frontend: ["frontend-card-v1", "frontend-nav-v1", "frontend-gallery-v1"],
  uiux: ["uiux-clinic-v1", "uiux-signup-v1", "uiux-bank-v1"],
  marketing: ["marketing-studynest-v1", "marketing-bookstore-v1", "marketing-reallocate-v1"],
  security: ["security-phishing-v1", "security-sharing-v1", "security-logs-v1"],
  data: ["data-attendance-v1", "data-conversion-v1", "data-outlier-v1"],
  ai: ["ai-sorting-v1", "ai-handbook-v1", "ai-scholarship-v1"]
};
