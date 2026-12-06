import { QSA } from "../data.js";
import { Bar, Crumbs, PageHead } from "./ui.jsx";

export default function PlanAssign({ plan, go, assigned = null }) {
  const items = assigned == null ? [QSA] : assigned;

  return (
    <>
      <Crumbs items={[{ label: "Home", onClick: () => go("home") }, { label: "Data Collection Planning" }]} />
      <PageHead title="Data Collection Planning" />
      {items.length === 0 ? (
        <div className="panel empty-state">
          <h2>No QSA assigned yet</h2>
          <p>Data planning opens once a manager assigns you a QSA.</p>
        </div>
      ) : (
        <div className="cards">
          {items.map((item) => {
            const view = plan.view(item.id);
            const overall = view.progress(view.all);
            const sectionsStarted = Object.keys(view.sections).length > 0;
            const done = view.complete;
            const status = done ? "Completed" : overall.done || sectionsStarted ? "In progress" : "Not started";
            return (
              <button
                className={`card ${done ? "is-done" : ""}`}
                type="button"
                key={item.id}
                onClick={() => go("planAreas", { qsaId: item.id })}
              >
                <span className={`pill ${done ? "done" : ""}`}>{status}</span>
                <h2>Complete data planning for {item.name}</h2>
                <p>{item.date}</p>
                <div className="meta">
                  <span>
                    <strong>{overall.done}</strong> of {overall.total} practices
                  </span>
                  <span>{overall.pct}%</span>
                </div>
                <Bar pct={overall.pct} ok={done} />
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
