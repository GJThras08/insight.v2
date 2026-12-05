import { useCallback, useEffect, useMemo, useState } from "react";
import { QSA, average } from "./data.js";

const keyFor = (user) => `insight.beta.v1.${user}`;

function load(user) {
  try {
    return JSON.parse(localStorage.getItem(keyFor(user))) || {};
  } catch {
    return {};
  }
}

/**
 * Per-browser storage for one signed-in user's QSA.
 * Shape on disk: { [qsaId]: { answers: { [practiceId]: {...} }, sections: { [areaCode]: true } } }
 */
export function useQsa(user, content) {
  const [state, setState] = useState(() => load(user));

  useEffect(() => {
    setState(load(user));
  }, [user]);

  const update = useCallback(
    (fn) => {
      setState((prev) => {
        const current = prev[QSA.id] || {};
        const next = {
          ...prev,
          [QSA.id]: fn({ answers: current.answers || {}, sections: current.sections || {} }),
        };
        localStorage.setItem(keyFor(user), JSON.stringify(next));
        return next;
      });
    },
    [user]
  );

  const answers = state[QSA.id]?.answers || {};
  const sections = state[QSA.id]?.sections || {};

  return useMemo(() => {
    const areas = content?.areas || [];
    const all = areas.flatMap((area) => area.practices);

    const isAnswered = (id) => Boolean(answers[id]?.submitted);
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
      overallScore: average(
        all.filter((p) => p.responseType === "rubric" && answers[p.id]?.score).map((p) => answers[p.id].score)
      ),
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
  }, [answers, sections, content, update]);
}
