import { STAFF_PASSWORD, USERS } from "./data.js";

// Beta only: staff accounts created by a manager live in this browser so they can sign in here.
const DIRECTORY_KEY = "insight.beta.staff.v1";

function readDirectory() {
  try {
    return JSON.parse(localStorage.getItem(DIRECTORY_KEY)) || {};
  } catch {
    return {};
  }
}

function writeDirectory(directory) {
  localStorage.setItem(DIRECTORY_KEY, JSON.stringify(directory));
}

export function usernameTaken(username) {
  return Boolean(USERS[username] || readDirectory()[username]);
}

export function addStaffAccount(username, record) {
  const directory = readDirectory();
  directory[username] = { password: STAFF_PASSWORD, role: "staff", ...record };
  writeDirectory(directory);
}

export function removeStaffAccount(username) {
  const directory = readDirectory();
  delete directory[username];
  writeDirectory(directory);
}

export function updateStaffAccount(oldUsername, newUsername, patch) {
  const directory = readDirectory();
  const current = directory[oldUsername];
  if (!current) return;
  if (oldUsername !== newUsername) delete directory[oldUsername];
  directory[newUsername] = { ...current, ...patch };
  writeDirectory(directory);
}

function qsaDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

// null means this login was not created by a manager, so the beta QSA still shows.
// Otherwise, the QSAs assigned to their organization, plus any assigned to their site.
export function qsasFor(username) {
  if (USERS[username]) return null;
  const record = readDirectory()[username];
  if (!record?.manager) return [];
  let stored;
  try {
    stored = JSON.parse(localStorage.getItem(`insight.beta.org.v1.${record.manager}`)) || {};
  } catch {
    stored = {};
  }
  const person = (stored.staff || []).find((item) => item.username === username);
  return (stored.qsas || [])
    .filter((item) => item.scope === "org" || item.siteId === person?.siteId)
    .map((item) => ({
      id: item.id,
      name: item.name,
      date: qsaDate(item.createdAt),
      scope: item.scope,
      siteId: item.siteId || null,
    }));
}

export function findAccount(username, password) {
  const account = USERS[username] || readDirectory()[username];
  if (!account || account.password !== password) return null;
  return { username, role: account.role };
}

export function roleOf(username) {
  return (USERS[username] || readDirectory()[username])?.role || "staff";
}
