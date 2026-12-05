import { LEVELS, QSA, average } from "../data.js";
import { Bar, Crumbs, PageHead } from "./ui.jsx";

export default function Reports({ content, qsa, go }) {
  const crumbs = <Crumbs items={[{ label: "Home", onClick: () => go("home") }, { label: "Data Reports" }]} />;

  if (!qsa.complete) {
    return (
      <>
        {crumbs}
        <PageHead title="Data Reports" />
        <div className="panel empty-state">
          <h2>No completed QSA yet</h2>
          <p>Submit every section in {QSA.name} and it will show up here.</p>
        </div>
      </>
    );
  }

  const areaScores = content.areas.map((area) => ({
    area,
    avg: average(
      area.practices
        .filter((practice) => practice.responseType === "rubric" && qsa.answers[practice.id]?.score)
        .map((practice) => qsa.answers[practice.id].score)
    ),
  }));
  const overall = qsa.overallScore;

  return (
    <>
      {crumbs}
      <PageHead title="Data Reports" />
      <div className="panel" style={{ marginBottom: 28 }}>
        <span className="pill done">Completed</span>
        <h2 style={{ fontSize: 22, margin: "10px 0 2px" }}>{QSA.name}</h2>
        <p className="muted" style={{ marginBottom: 24 }}>
          {QSA.date}
        </p>
        <div className="score-hero" style={{ marginBottom: 0 }}>
          <div className="big">
            {overall ?? "–"}
            <small>/ 10 overall</small>
          </div>
          <Bar pct={overall == null ? 0 : (overall / 10) * 100} />
        </div>
      </div>

      <div className="section-label">Scores by section</div>
      <div className="area-grid">
        {areaScores.map(({ area, avg }) => (
          <div className="area-stat" key={area.code}>
            <h3>{area.name}</h3>
            <div className="value">
              <strong>{avg ?? "–"}</strong>
              <span className="muted small">{avg == null ? "Checklist only" : "/ 10"}</span>
            </div>
            <Bar pct={avg == null ? 0 : (avg / 10) * 100} />
          </div>
        ))}
      </div>

      <div className="section-label">Every practice</div>
      {areaScores.map(({ area, avg }) => (
        <details className="area" key={area.code}>
          <summary>
            <span>{area.name}</span>
            <span className="muted small">{avg == null ? "Checklist only" : `Average ${avg} / 10`}</span>
          </summary>
          {area.practices.map((practice) => {
            const answer = qsa.answers[practice.id] || {};
            const rubric = practice.responseType === "rubric";
            const choice = rubric ? LEVELS[Number(answer.choice) - 1] || "" : answer.choice || "";
            const score = rubric && answer.score ? `${answer.score} / 10` : "";
            return (
              <div className="practice-row" key={practice.id}>
                <div className="name">{practice.practice}</div>
                <div className="result">
                  {choice ? <span>{choice}</span> : null}
                  {score ? (
                    <span>
                      <strong>{score}</strong>
                    </span>
                  ) : null}
                </div>
                {answer.notes ? <div className="note">{answer.notes}</div> : null}
              </div>
            );
          })}
        </details>
      ))}
    </>
  );
}
