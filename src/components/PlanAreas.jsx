import { QSA } from "../data.js";
import { Bar, Crumbs, PageHead } from "./ui.jsx";

export default function PlanAreas({ content, plan, go, meta = QSA }) {
  const overall = plan.progress(plan.all);
  const submittedCount = content.areas.filter((area) => plan.isSectionSubmitted(area.code)).length;

  function startOverPlan() {
    if (!window.confirm(`Start over data planning for ${meta.name}? All of your plan answers will be cleared.`)) return;
    plan.clear(
      plan.all.map((practice) => practice.id),
      content.areas.map((area) => area.code)
    );
  }

  function startOverArea(area) {
    if (!window.confirm(`Start over ${area.name}? Your plan answers in this section will be cleared.`)) return;
    plan.clear(
      area.practices.map((practice) => practice.id),
      [area.code]
    );
  }

  function openArea(area) {
    const firstOpen = area.practices.findIndex((practice) => !plan.isAnswered(practice.id));
    if (firstOpen === -1) go("planSection", { areaCode: area.code });
    else go("planPractice", { areaCode: area.code, index: firstOpen });
  }

  return (
    <>
      <Crumbs
        items={[
          { label: "Home", onClick: () => go("home") },
          { label: "Data Collection Planning", onClick: () => go("planAssign") },
          { label: meta.name },
        ]}
      />
      <PageHead title={`Data planning for ${meta.name}`} lede={meta.date} />
      {plan.complete ? (
        <div className="complete-banner">
          <div>
            <h2>Data planning for {meta.name} is complete</h2>
            <p className="muted">All {content.areas.length} sections have been submitted.</p>
          </div>
          <button className="btn" type="button" onClick={() => go("assign")}>
            Go to QSA
          </button>
        </div>
      ) : null}
      <div className="summary">
        <span className="count">
          {submittedCount} of {content.areas.length} sections submitted
        </span>
        <Bar pct={overall.pct} ok={plan.complete} />
        <span className="count">{overall.pct}%</span>
        <button className="btn secondary" type="button" onClick={startOverPlan} disabled={!overall.done}>
          Start over plan
        </button>
      </div>
      <div className="cards">
        {content.areas.map((area) => {
          const stat = plan.progress(area.practices);
          const submitted = plan.isSectionSubmitted(area.code);
          const status = submitted
            ? "Submitted"
            : plan.sectionAnswered(area)
              ? "Ready to submit"
              : stat.done
                ? "In progress"
                : "Not started";
          return (
            <div className="card-wrap" key={area.code}>
              <button className={`card ${submitted ? "is-done" : ""}`} type="button" onClick={() => openArea(area)}>
                <span className={`pill ${submitted ? "done" : ""}`}>{status}</span>
                <h2>{area.name}</h2>
                <div className="meta">
                  <span>
                    <strong>{stat.done}</strong> of {stat.total} practices
                  </span>
                  <span>{stat.pct}%</span>
                </div>
                <Bar pct={stat.pct} ok={submitted} />
              </button>
              <button
                className="btn ghost start-over"
                type="button"
                onClick={() => startOverArea(area)}
                disabled={!stat.done}
              >
                Start over
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
