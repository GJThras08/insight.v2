import { useState } from "react";
import { CHECKS, LEVELS, QSA } from "../data.js";
import { Bar, Crumbs } from "./ui.jsx";

export default function Practice({ content, qsa, areaCode, index, go, meta = QSA }) {
  const area = content.areas.find((item) => item.code === areaCode);
  const practice = area.practices[index];
  const saved = qsa.answers[practice.id] || {};
  const rubric = practice.responseType === "rubric";
  const stat = qsa.progress(area.practices);
  // A submitted section is read only: answers can be reviewed but not changed.
  const locked = qsa.isSectionSubmitted(area.code);

  const [choice, setChoice] = useState(saved.choice ?? null);
  const [notes, setNotes] = useState(saved.notes ?? "");
  const [error, setError] = useState("");

  // Draft values are kept as the person works, so leaving and returning loses nothing.
  function pickChoice(value) {
    if (locked) return;
    setChoice(value);
    setError("");
    qsa.writeAnswer(practice.id, { choice: value, notes });
  }

  function changeNotes(value) {
    if (locked) return;
    setNotes(value);
    qsa.writeAnswer(practice.id, { notes: value });
  }

  function next() {
    if (locked) {
      if (index < area.practices.length - 1) go("practice", { areaCode, index: index + 1 });
      else go("section", { areaCode });
      return;
    }
    if (!choice) {
      setError(rubric ? "Select one description to continue." : "Select a status to continue.");
      return;
    }
    qsa.writeAnswer(practice.id, { choice, notes, submitted: true });

    const lastIndex = area.practices.length - 1;
    const othersAnswered = area.practices.every((item) => item.id === practice.id || qsa.isAnswered(item.id));
    if (index < lastIndex) {
      go("practice", { areaCode, index: index + 1 });
    } else if (othersAnswered) {
      go("section", { areaCode });
    } else {
      const firstOpen = area.practices.findIndex((item) => item.id !== practice.id && !qsa.isAnswered(item.id));
      go("practice", { areaCode, index: firstOpen });
    }
  }

  function startOverSection() {
    if (!window.confirm(`Start over ${area.name}? Your answers in this section will be cleared.`)) return;
    qsa.clear(
      area.practices.map((item) => item.id),
      [area.code]
    );
    go("areas");
  }

  return (
    <>
      <Crumbs
        items={[
          { label: "Home", onClick: () => go("home") },
          { label: meta.name, onClick: () => go("areas") },
          { label: area.name },
        ]}
      />
      <div className="practice-head">
        <div className="meta-row">
          <span className="eyebrow">
            Practice {index + 1} of {area.practices.length}
          </span>
          <Bar pct={stat.pct} />
          <span className="small muted">{stat.done} submitted</span>
          {locked ? <span className="pill done">Submitted, review only</span> : null}
        </div>
        <div className="context">
          <div className="line">
            <span className="text">{practice.standard}</span>
          </div>
          <div className="line">
            <span className="text">{practice.indicator}</span>
          </div>
        </div>
        {practice.group ? <span className="pill practice-group">{practice.group}</span> : null}
        <h1 className="practice-title">{practice.practice}</h1>
      </div>

      <div className="practice-layout">
        <div className="practice-main">
          <div className="section-label">{rubric ? "Select the description that fits" : "Select a status"}</div>
          {rubric ? (
            <div className="blocks">
              {LEVELS.map((label, i) => {
                const text = practice.levels[i] || "";
                const selected = choice === String(i + 1);
                return (
                  <button
                    key={label}
                    className={`block ${selected ? "selected" : ""}`}
                    type="button"
                    disabled={locked}
                    aria-pressed={selected}
                    onClick={() => pickChoice(String(i + 1))}
                  >
                    <span className="level">{label}</span>
                    <span className={`body ${text ? "" : "empty"}`}>{text || "No description for this level."}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="checks">
              {CHECKS.map((label) => (
                <button
                  key={label}
                  className={`check ${choice === label ? "selected" : ""}`}
                  type="button"
                  disabled={locked}
                  aria-pressed={choice === label}
                  onClick={() => pickChoice(label)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <aside className="notes">
          <h3>Examples, Evidence, Notes</h3>
          <textarea
            className="textarea"
            aria-label="Examples, Evidence, Notes"
            value={notes}
            readOnly={locked}
            onChange={(event) => changeNotes(event.target.value)}
          />
        </aside>
      </div>

      <div className="actionbar">
        <div className="actionbar-inner">
          <div className="left">
            <button className="btn ghost" type="button" onClick={startOverSection} disabled={!stat.done}>
              Start over section
            </button>
            <p className="error" role="alert">
              {error}
            </p>
          </div>
          <div className="buttons">
            <button
              className="btn secondary"
              type="button"
              disabled={index === 0}
              onClick={() => go("practice", { areaCode, index: index - 1 })}
            >
              Previous
            </button>
            <button className="btn" type="button" onClick={next}>
              Next
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
