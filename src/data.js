export const USERS = {
  "gio.ask": "beta",
  "erin.ask": "beta",
};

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
  return Math.round((numbers.reduce((sum, value) => sum + value, 0) / numbers.length) * 10) / 10;
}
