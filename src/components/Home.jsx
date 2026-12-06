export default function Home({ go }) {
  return (
    <section className="stage">
      <img className="stage-art" src="/brand/insight-hero.png" alt="" aria-hidden="true" />
      <div className="stage-fore">
        <h1>INSIGHT</h1>
        <p>Assess your organization or view results.</p>
        <div className="stage-cards">
          <button className="card" type="button" onClick={() => go("planAssign")}>
            <h2>Data Collection Planning</h2>
            <span className="arrow" aria-hidden="true">→</span>
          </button>
          <button className="card" type="button" onClick={() => go("assign")}>
            <h2>QSA</h2>
            <span className="arrow" aria-hidden="true">→</span>
          </button>
          <button className="card" type="button" onClick={() => go("reports")}>
            <h2>Data Reports</h2>
            <span className="arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  );
}
