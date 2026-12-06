import { QSA } from "../data.js";
import { Crumbs } from "./ui.jsx";

export default function PlanSection({ content, plan, areaCode, go, meta = QSA }) {
  const area = content.areas.find((item) => item.code === areaCode);
  const submitted = plan.isSectionSubmitted(area.code);
  const total = area.practices.length;

  function submit() {
    plan.submitSection(area.code);
    go("planAreas");
  }

  function startOver() {
    if (!window.confirm(`Start over ${area.name}? Your plan answers in this section will be cleared.`)) return;
    plan.clear(
      area.practices.map((practice) => practice.id),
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
      <div className="panel empty-state">
        <span className={`pill ${submitted ? "done" : ""}`}>{submitted ? "Submitted" : "Ready to submit"}</span>
        <h2 style={{ marginTop: 14 }}>{area.name}</h2>
        <p>
          {submitted
            ? `This section has been submitted. ${total} practices.`
            : `You have gone through all ${total} practices in this section.`}
        </p>
        <div className="actions-row">
          <button
            className="btn secondary"
            type="button"
            onClick={() => go("planPractice", { areaCode: area.code, index: 0 })}
          >
            Review answers
          </button>
          {submitted ? (
            <button className="btn secondary" type="button" onClick={startOver}>
              Start over
            </button>
          ) : (
            <button className="btn" type="button" onClick={submit}>
              Submit {area.name}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
