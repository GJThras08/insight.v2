import { useCallback, useEffect, useMemo, useState } from "react";
import { QSA, average, rating } from "./data.js";

// The QSA and its data collection plan are stored separately, but both hang off the same assigned QSA id.
const keyFor = (user, store) => (store === "plan" ? `insight.beta.plan.v1.${user}` : `insight.beta.v1.${user}`);

// How many QSAs this person has fully submitted. Read straight from their saved answers.
export function completedQsaCount(username, areaCodes) {
  try {
    const data = JSON.parse(localStorage.getItem(keyFor(username))) || {};
    return Object.values(data).filter(
      (entry) => areaCodes.length > 0 && areaCodes.every((code) => entry?.sections?.[code])
    ).length;
  } catch {
    return 0;
  }
}

function load(user, store) {
  try {
    return JSON.parse(localStorage.getItem(keyFor(user, store))) || {};
  } catch {
    return {};
  }
}

/**
 * Per-browser storage for one signed-in user's QSA (store "qsa") or its data collection plan (store "plan").
 * Shape on disk: { [qsaId]: { answers: { [practiceId]: {...} }, sections: { [areaCode]: true } } }
 */
export function useQsa(user, content, store = "qsa", qsaId = QSA.id) {
  const [state, setState] = useState(() => load(user, store));

  useEffect(() => {
    setState(load(user, store));
  }, [user, store]);

  const update = useCallback(
    (fn) => {
      setState((prev) => {
        const current = prev[qsaId] || {};
        const next = {
          ...prev,
          [qsaId]: fn({ answers: current.answers || {}, sections: current.sections || {} }),
        };
        localStorage.setItem(keyFor(user, store), JSON.stringify(next));
        return next;
      });
    },
    [user, store, qsaId]
  );

  return useMemo(() => {
    const areas = content?.areas || [];
    const all = areas.flatMap((area) => area.practices);

    // One saved QSA, by its id. The list screens read several; writing always uses the open one.
    function view(id) {
      const record = state[id] || {};
      const answers = record.answers || {};
      const sections = record.sections || {};
      const isAnswered = (practiceId) => Boolean(answers[practiceId]?.submitted);
      const isSectionSubmitted = (code) => Boolean(sections[code]);
      const sectionAnswered = (area) => area.practices.every((practice) => isAnswered(practice.id));
      const progress = (practices) => {
        const done = practices.filter((practice) => isAnswered(practice.id)).length;
        return {
          done,
          total: practices.length,
          pct: practices.length ? Math.round((done / practices.length) * 100) : 0,
        };
      };
      return {
        answers,
        sections,
        all,
        isAnswered,
        isSectionSubmitted,
        sectionAnswered,
        progress,
        complete: areas.length > 0 && areas.every((area) => isSectionSubmitted(area.code)),
        overallScore: average(all.map((practice) => rating(practice, answers[practice.id])).filter((value) => value != null)),
      };
    }

    return {
      ...view(qsaId),
      view,
      writeAnswer: (id, patch) =>
        update((qsa) => ({ ...qsa, answers: { ...qsa.answers, [id]: { ...(qsa.answers[id] || {}), ...patch } } })),
      submitSection: (code) => update((qsa) => ({ ...qsa, sections: { ...qsa.sections, [code]: true } })),
      clear: (practiceIds, areaCodes) =>
        update((qsa) => {
          const nextAnswers = { ...qsa.answers };
          practiceIds.forEach((id) => delete nextAnswers[id]);
          const nextSections = { ...qsa.sections };
          areaCodes.forEach((code) => delete nextSections[code]);
          return { answers: nextAnswers, sections: nextSections };
        }),
    };
  }, [state, content, update, qsaId]);
}
