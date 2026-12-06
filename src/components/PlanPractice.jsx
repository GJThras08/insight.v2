import { useState } from "react";
import { PLAN_FIELDS, QSA } from "../data.js";
import { Bar, Crumbs } from "./ui.jsx";

export default function PlanPractice({ content, plan, areaCode, index, go, meta = QSA }) {
  const area = content.areas.find((item) => item.code === areaCode);
  const practice = area.practices[index];
  const saved = plan.answers[practice.id] || {};
  const stat = plan.progress(area.practices);
  // A submitted section is read only: answers can be reviewed but not changed.
  const locked = plan.isSectionSubmitted(area.code);

  const [values, setValues] = useState({
    know: saved.know ?? "",
    where: saved.where ?? "",
    when: saved.when ?? "",
  });

  // Draft values are kept as the person works, so leaving and returning loses nothing.
  function change(key, value) {
    if (locked) return;
    setValues((prev) => ({ ...prev, [key]: value }));
    plan.writeAnswer(practice.id, { [key]: value });
  }

  function next() {
    if (locked) {
      if (index < area.practices.length - 1) go("planPractice", { areaCode, index: index + 1 });
      else go("planSection", { areaCode });
      return;
    }
    // Every answer is optional, so Next always saves and moves on.
    plan.writeAnswer(practice.id, { ...values, submitted: true });

    const lastIndex = area.practices.length - 1;
    const othersDone = area.practices.every((item) => item.id === practice.id || plan.isAnswered(item.id));
    if (index < lastIndex) {
      go("planPractice", { areaCode, index: index + 1 });
    } else if (othersDone) {
      go("planSection", { areaCode });
    } else {
      const firstOpen = area.practices.findIndex((item) => item.id !== practice.id && !plan.isAnswered(item.id));
      go("planPractice", { areaCode, index: firstOpen });
    }
  }

  function startOverSection() {
    if (!window.confirm(`Start over ${area.name}? Your plan answers in this section will be cleared.`)) return;
    plan.clear(
      area.practices.map((item) => item.id),
      [area.code]
    );
    go("planAreas");
  }

  return (
    <>
      <Crumbs
        items={[
          { label: "Home", onClick: () => go("home") },
          { label: "Data Collection Planning", onClick: () => go("planAssign") },
          { label: meta.name, onClick: () => go("planAreas") },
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

      <div className="plan-fields">
        {PLAN_FIELDS.map((field) => (
          <section className="notes" key={field.key}>
            <h3>{field.label}</h3>
            <textarea
              className="textarea"
              aria-label={field.label}
              value={values[field.key]}
              readOnly={locked}
              onChange={(event) => change(field.key, event.target.value)}
            />
          </section>
        ))}
      </div>

      <div className="actionbar">
        <div className="actionbar-inner">
          <div className="left">
            <button className="btn ghost" type="button" onClick={startOverSection} disabled={!stat.done}>
              Start over section
            </button>
          </div>
          <div className="buttons">
            <button
              className="btn secondary"
              type="button"
              disabled={index === 0}
              onClick={() => go("planPractice", { areaCode, index: index - 1 })}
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
