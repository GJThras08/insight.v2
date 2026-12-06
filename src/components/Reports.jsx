import { LEVELS, QSA, average, rating } from "../data.js";
import { Bar, Crumbs, PageHead } from "./ui.jsx";

export default function Reports({ content, qsa, go, view = "list", areaCode }) {
  const homeCrumb = { label: "Home", onClick: () => go("home") };
  const listCrumb = { label: "Data Reports", onClick: () => go("reports") };

  const areaScores = content.areas.map((area) => ({
    area,
    submitted: qsa.isSectionSubmitted(area.code),
    avg: average(
      area.practices.map((practice) => rating(practice, qsa.answers[practice.id])).filter((value) => value != null)
    ),
  }));
  // Only submitted sections count toward results.
  const submittedAreas = areaScores.filter((item) => item.submitted);
  const submittedCount = submittedAreas.length;
  const overall = average(
    submittedAreas.flatMap(({ area }) =>
      area.practices.map((practice) => rating(practice, qsa.answers[practice.id])).filter((value) => value != null)
    )
  );
  const total = content.areas.length;
  const complete = qsa.complete;
  const hasResults = submittedCount > 0;

  if (view === "section" && hasResults) {
    const entry = areaScores.find((item) => item.area.code === areaCode && item.submitted);
    if (entry) {
      const { area, avg } = entry;
      return (
        <>
          <Crumbs items={[homeCrumb, listCrumb, { label: QSA.name, onClick: () => go("report") }, { label: area.name }]} />
          <PageHead title={area.name} lede={avg == null ? "Checklist only" : `Average ${avg} / 4`} />
          <div className="panel results-list">
            {area.practices.map((practice) => {
              const answer = qsa.answers[practice.id] || {};
              const rubric = practice.responseType === "rubric";
              const choice = rubric ? LEVELS[Number(answer.choice) - 1] || "" : answer.choice || "";
              const score = rating(practice, answer) ? `${rating(practice, answer)} / 4` : "";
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
          </div>
        </>
      );
    }
  }

  if (view === "qsa" && hasResults) {
    return (
      <>
        <Crumbs items={[homeCrumb, listCrumb, { label: QSA.name }]} />
        <PageHead title={QSA.name} lede={QSA.date} />
        <div className="panel" style={{ marginBottom: 28 }}>
          <span className={`pill ${complete ? "done" : ""}`}>{complete ? "Completed" : "In progress"}</span>
          <div className="score-hero" style={{ margin: "16px 0 0" }}>
            <div className="big">
              {overall ?? "–"}
              <small>/ 4 {complete ? "overall" : `across ${submittedCount} of ${total} sections`}</small>
            </div>
            <Bar pct={overall == null ? 0 : (overall / 4) * 100} />
          </div>
        </div>

        <div className="section-label">Results by section</div>
        <div className="cards">
          {areaScores.map(({ area, avg, submitted }) =>
            submitted ? (
              <button
                className="card"
                type="button"
                key={area.code}
                onClick={() => go("reportSection", { areaCode: area.code })}
              >
                <h2>{area.name}</h2>
                <div className="meta">
                  <span>
                    <strong>{avg ?? "–"}</strong> {avg == null ? "Checklist only" : "/ 4"}
                  </span>
                  <span>View results →</span>
                </div>
                <Bar pct={avg == null ? 0 : (avg / 4) * 100} ok />
              </button>
            ) : (
              <div className="card is-locked" key={area.code}>
                <span className="pill">Not submitted</span>
                <h2>{area.name}</h2>
                <p>Submit this section to see its results.</p>
              </div>
            )
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <Crumbs items={[homeCrumb, { label: "Data Reports" }]} />
      <PageHead title="Data Reports" />
      <div className="cards">
        <button
          className={`card ${complete ? "is-done" : hasResults ? "" : "is-locked"}`}
          type="button"
          disabled={!hasResults}
          onClick={() => go("report")}
        >
          <span className={`pill ${complete ? "done" : ""}`}>
            {complete ? "Completed" : hasResults ? "In progress" : "No results yet"}
          </span>
          <h2>{QSA.name}</h2>
          <p>{QSA.date}</p>
          <div className="meta">
            {hasResults ? (
              <>
                <span>
                  <strong>{overall ?? "–"}</strong> / 4
                </span>
                <span>
                  {submittedCount} of {total} sections submitted
                </span>
              </>
            ) : (
              <span>Submit a section to see its results here.</span>
            )}
          </div>
        </button>
      </div>
    </>
  );
}
