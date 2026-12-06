import { useCallback, useEffect, useState } from "react";
import { addStaffAccount, removeStaffAccount, updateStaffAccount, usernameTaken } from "./accounts.js";
import { REGISTERED_ORGS } from "./data.js";

const keyFor = (user) => `insight.beta.org.v1.${user}`;

const EMPTY = { org: null, sites: [], staff: [], qsas: [] };

function load(user) {
  try {
    return { ...EMPTY, ...(JSON.parse(localStorage.getItem(keyFor(user))) || {}) };
  } catch {
    return EMPTY;
  }
}

// "Boys & Girls Club", "boys and girls club", and "Boys  Girls Club" are the same organization.
export function normalizeOrgName(name) {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word && word !== "and")
    .join("");
}

const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * Per-browser storage for one manager's organization, sites, and staff.
 * Shape on disk: { org: { name, registeredAt } | null, sites: [{ id, name, county }], staff: [{ id, first, last, email, username, siteId }] }
 */
export function useOrg(user) {
  const [state, setState] = useState(() => load(user));

  useEffect(() => {
    setState(load(user));
  }, [user]);

  const save = useCallback(
    (next) => {
      localStorage.setItem(keyFor(user), JSON.stringify(next));
      setState(next);
    },
    [user]
  );

  function registerOrg(rawName) {
    const name = rawName.trim().replace(/\s+/g, " ");
    if (!name) return { ok: false, error: "Enter your organization's name." };
    if (state.org) return { ok: false, error: "Your organization is already registered." };
    if (REGISTERED_ORGS.some((existing) => normalizeOrgName(existing) === normalizeOrgName(name))) {
      return { ok: false, error: "That organization is already registered. Contact OregonASK if this is a mistake." };
    }
    save({ ...state, org: { name, registeredAt: new Date().toISOString() } });
    return { ok: true };
  }

  function addSite({ name, county }) {
    const clean = name.trim().replace(/\s+/g, " ");
    if (!clean) return { ok: false, error: "Enter a site name." };
    if (state.sites.some((site) => site.name.toLowerCase() === clean.toLowerCase())) {
      return { ok: false, error: "A site with that name already exists." };
    }
    save({ ...state, sites: [...state.sites, { id: newId("site"), name: clean, county: county.trim() }] });
    return { ok: true };
  }

  function updateSite(id, { name, county }) {
    const clean = name.trim().replace(/\s+/g, " ");
    if (!clean) return { ok: false, error: "Enter a site name." };
    if (state.sites.some((site) => site.id !== id && site.name.toLowerCase() === clean.toLowerCase())) {
      return { ok: false, error: "A site with that name already exists." };
    }
    save({
      ...state,
      sites: state.sites.map((site) => (site.id === id ? { ...site, name: clean, county: county.trim() } : site)),
    });
    return { ok: true };
  }

  function removeSite(id) {
    if (state.staff.some((person) => person.siteId === id)) return;
    save({ ...state, sites: state.sites.filter((site) => site.id !== id) });
  }

  function addStaff({ first, last, email, siteId }) {
    const username = email.trim().toLowerCase();
    if (!first.trim() || !last.trim()) return { ok: false, error: "Enter a first and last name." };
    if (!/^\S+@\S+\.\S+$/.test(username)) return { ok: false, error: "Enter a valid email address." };
    if (usernameTaken(username)) return { ok: false, error: "An account with that email already exists." };
    const person = {
      id: newId("staff"),
      first: first.trim(),
      last: last.trim(),
      email: username,
      username,
      siteId: siteId || null,
    };
    addStaffAccount(username, { displayName: `${person.first} ${person.last}`, manager: user });
    save({ ...state, staff: [...state.staff, person] });
    return { ok: true, person };
  }

  function updateStaff(id, { first, last, email, siteId }) {
    const person = state.staff.find((item) => item.id === id);
    if (!person) return { ok: false, error: "That staff person was not found." };
    const username = email.trim().toLowerCase();
    if (!first.trim() || !last.trim()) return { ok: false, error: "Enter a first and last name." };
    if (!/^\S+@\S+\.\S+$/.test(username)) return { ok: false, error: "Enter a valid email address." };
    if (username !== person.username && usernameTaken(username)) {
      return { ok: false, error: "An account with that email already exists." };
    }
    const next = {
      ...person,
      first: first.trim(),
      last: last.trim(),
      email: username,
      username,
      siteId: siteId || null,
    };
    updateStaffAccount(person.username, username, { displayName: `${next.first} ${next.last}` });
    // Answers are stored under the username, so they follow an email change.
    if (person.username !== username) {
      ["insight.beta.v1", "insight.beta.plan.v1"].forEach((prefix) => {
        const stored = localStorage.getItem(`${prefix}.${person.username}`);
        if (stored != null) {
          localStorage.setItem(`${prefix}.${username}`, stored);
          localStorage.removeItem(`${prefix}.${person.username}`);
        }
      });
    }
    save({ ...state, staff: state.staff.map((item) => (item.id === id ? next : item)) });
    return { ok: true };
  }

  function assignStaffToSite(staffId, siteId) {
    save({
      ...state,
      staff: state.staff.map((person) => (person.id === staffId ? { ...person, siteId } : person)),
    });
  }

  function addQsa({ name, scope, siteId }) {
    const clean = name.trim().replace(/\s+/g, " ");
    if (!clean) return { ok: false, error: "Enter a title for this QSA." };
    if (scope === "site" && !siteId) return { ok: false, error: "Choose a site." };
    const qsa = {
      id: newId("qsa"),
      name: clean,
      scope: scope === "site" ? "site" : "org",
      siteId: scope === "site" ? siteId : null,
      createdAt: new Date().toISOString(),
    };
    save({ ...state, qsas: [...(state.qsas || []), qsa] });
    return { ok: true };
  }

  function removeQsa(id) {
    save({ ...state, qsas: (state.qsas || []).filter((item) => item.id !== id) });
  }

  function removeStaff(id) {
    const person = state.staff.find((item) => item.id === id);
    if (person) removeStaffAccount(person.username);
    save({ ...state, staff: state.staff.filter((item) => item.id !== id) });
  }

  return {
    ...state,
    registerOrg,
    addSite,
    updateSite,
    removeSite,
    addStaff,
    updateStaff,
    removeStaff,
    assignStaffToSite,
    addQsa,
    removeQsa,
  };
}
