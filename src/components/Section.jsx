import { QSA } from "../data.js";
import { Crumbs } from "./ui.jsx";

export default function Section({ content, qsa, areaCode, go, meta = QSA }) {
  const area = content.areas.find((item) => item.code === areaCode);
  const submitted = qsa.isSectionSubmitted(area.code);
  const total = area.practices.length;

  function submit() {
    qsa.submitSection(area.code);
    go("areas");
  }

  function startOver() {
    if (!window.confirm(`Start over ${area.name}? Your answers in this section will be cleared.`)) return;
    qsa.clear(
      area.practices.map((practice) => practice.id),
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
      <div className="panel empty-state">
        <span className={`pill ${submitted ? "done" : ""}`}>{submitted ? "Submitted" : "Ready to submit"}</span>
        <h2 style={{ marginTop: 14 }}>{area.name}</h2>
        <p>
          {submitted
            ? `This section has been submitted. ${total} practices.`
            : `You have answered all ${total} practices in this section.`}
        </p>
        <div className="actions-row">
          <button
            className="btn secondary"
            type="button"
            onClick={() => go("practice", { areaCode: area.code, index: 0 })}
          >
            Review answers
          </button>
          {submitted ? (
            <>
              <button className="btn secondary" type="button" onClick={startOver}>
                Start over
              </button>
              <button className="btn" type="button" onClick={() => go("reportSection", { areaCode: area.code })}>
                View results
              </button>
            </>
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
