import { QSA } from "../data.js";
import { Bar, Crumbs, PageHead } from "./ui.jsx";

export default function Areas({ content, qsa, go, meta = QSA }) {
  const overall = qsa.progress(qsa.all);
  const submittedCount = content.areas.filter((area) => qsa.isSectionSubmitted(area.code)).length;

  function startOverQsa() {
    if (!window.confirm(`Start over ${meta.name}? All of your answers will be cleared.`)) return;
    qsa.clear(
      qsa.all.map((practice) => practice.id),
      content.areas.map((area) => area.code)
    );
  }

  function startOverArea(area) {
    if (!window.confirm(`Start over ${area.name}? Your answers in this section will be cleared.`)) return;
    qsa.clear(
      area.practices.map((practice) => practice.id),
      [area.code]
    );
  }

  function openArea(area) {
    const firstOpen = area.practices.findIndex((practice) => !qsa.isAnswered(practice.id));
    if (firstOpen === -1) go("section", { areaCode: area.code });
    else go("practice", { areaCode: area.code, index: firstOpen });
  }

  return (
    <>
      <Crumbs
        items={[
          { label: "Home", onClick: () => go("home") },
          { label: "QSA", onClick: () => go("assign") },
          { label: meta.name },
        ]}
      />
      <PageHead title={meta.name} lede={meta.date} />
      {qsa.complete ? (
        <div className="complete-banner">
          <div>
            <h2>{meta.name} is complete</h2>
            <p className="muted">All {content.areas.length} sections have been submitted.</p>
          </div>
          <button className="btn" type="button" onClick={() => go("reports")}>
            View results
          </button>
        </div>
      ) : null}
      <div className="summary">
        <span className="count">
          {submittedCount} of {content.areas.length} sections submitted
        </span>
        <Bar pct={overall.pct} ok={qsa.complete} />
        <span className="count">{overall.pct}%</span>
        <button className="btn secondary" type="button" onClick={startOverQsa} disabled={!overall.done}>
          Start over QSA
        </button>
      </div>
      <div className="cards">
        {content.areas.map((area) => {
          const stat = qsa.progress(area.practices);
          const submitted = qsa.isSectionSubmitted(area.code);
          const status = submitted
            ? "Submitted"
            : qsa.sectionAnswered(area)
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
