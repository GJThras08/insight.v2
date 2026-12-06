// Hard-coded beta logins. Staff accounts a manager creates are added on top of these (see accounts.js).
export const USERS = {
  "gio.ask": { password: "beta", role: "staff" },
  "erin.ask": { password: "beta", role: "staff" },
  "manager.ask": { password: "beta", role: "manager" },
};

// Organizations that are already registered, so the one-time registration rule can be shown in the beta.
export const REGISTERED_ORGS = ["Sample Afterschool Alliance", "Demo Youth Network"];

export const STAFF_PASSWORD = "beta";

export const QSA = {
  id: "qsa-1",
  name: "QSA 1",
  date: "December 5, 2026",
};

export const LEVELS = [
  "1: STANDARD NOT MET/INCOMPLETE",
  "2: APPROACHING STANDARD/EMERGING",
  "3: MEETS STANDARD/SATISFACTORY",
  "4: EXCEEDS STANDARD/EXEMPLARY",
];

export const CHECKS = ["COMPLETE", "IN PROGRESS", "NOT STARTED", "NA"];

export function average(numbers) {
  if (!numbers.length) return null;
  return Math.round((numbers.reduce((sum, value) => sum + value, 0) / numbers.length) * 100) / 100;
}

// The rating for a practice is the number of the option chosen (1 to 4). Checklist practices have no rating.
export function rating(practice, answer) {
  if (practice.responseType !== "rubric") return null;
  const value = Number(answer?.choice);
  return value >= 1 && value <= 4 ? value : null;
}

// Data Collection Planning: three open questions per practice (wording from the Bumper Stickers sheet).
export const PLAN_FIELDS = [
  { key: "know", label: "What do I already know about this?" },
  { key: "where", label: "Where will I observe or collect information on this?" },
  { key: "when", label: "When will I observe or collect information on this?" },
];
