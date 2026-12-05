import { QSA } from "../data.js";
import { Bar, Crumbs, PageHead } from "./ui.jsx";

export default function Assign({ qsa, go }) {
  const overall = qsa.progress(qsa.all);
  const sectionsStarted = Object.keys(qsa.sections).length > 0;
  const done = qsa.complete;
  const status = done ? "Completed" : overall.done || sectionsStarted ? "In progress" : "Not started";

  return (
    <>
      <Crumbs items={[{ label: "Home", onClick: () => go("home") }, { label: "Assign QSA" }]} />
      <PageHead title="Assign QSA" lede="Open a QSA assigned to you." />
      <div className="cards">
        <button className={`card ${done ? "is-done" : ""}`} type="button" onClick={() => go("areas")}>
          <span className={`pill ${done ? "done" : ""}`}>{status}</span>
          <h2>{QSA.name}</h2>
          <p>{QSA.date}</p>
          <div className="meta">
            <span>
              <strong>{overall.done}</strong> of {overall.total} practices
            </span>
            <span>{overall.pct}%</span>
          </div>
          <Bar pct={overall.pct} ok={done} />
        </button>
      </div>
    </>
  );
}
