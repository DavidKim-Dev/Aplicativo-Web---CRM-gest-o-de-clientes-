export const HOME = { emergentLink: "home-emergent-link" };

export const AUTH = {
  emailInput: "auth-email-input",
  passwordInput: "auth-password-input",
  nameInput: "auth-name-input",
  submitBtn: "auth-submit-btn",
  toggleLink: "auth-toggle-link",
  logoutBtn: "sidebar-logout-btn",
  errorMsg: "auth-error-msg",
};

export const NAV = {
  dashboard: "nav-dashboard",
  clients: "nav-clients",
  pipeline: "nav-pipeline",
  tasks: "nav-tasks",
};

export const DASH = {
  root: "dashboard-root",
  metricClients: "metric-clients",
  metricPipeline: "metric-pipeline",
  metricWon: "metric-won",
  metricConversion: "metric-conversion",
};

export const CLI = {
  root: "clients-root",
  newBtn: "client-new-btn",
  searchInput: "client-search-input",
  saveBtn: "client-save-btn",
  row: (id) => `client-row-${id}`,
  editBtn: (id) => `client-edit-${id}`,
  deleteBtn: (id) => `client-delete-${id}`,
  detailBtn: (id) => `client-detail-${id}`,
};

export const DEAL = {
  root: "pipeline-root",
  newBtn: "deal-new-btn",
  saveBtn: "deal-save-btn",
  card: (id) => `deal-card-${id}`,
  column: (stage) => `deal-column-${stage}`,
};

export const TASK = {
  root: "tasks-root",
  newBtn: "task-new-btn",
  saveBtn: "task-save-btn",
  row: (id) => `task-row-${id}`,
  toggle: (id) => `task-toggle-${id}`,
  delete: (id) => `task-delete-${id}`,
};
