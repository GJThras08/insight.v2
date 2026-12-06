export default function ManagerHome({ org, go }) {
  const registered = Boolean(org.org);

  return (
    <section className="stage">
      <img className="stage-art" src="/brand/insight-hero.png" alt="" aria-hidden="true" />
      <div className="stage-fore">
        <h1>INSIGHT</h1>
        <p>{registered ? org.org.name : "Register your organization to get started."}</p>
        <div className="stage-cards">
          <button className="card" type="button" onClick={() => go("org")}>
            <h2>Organization</h2>
            <span className="arrow" aria-hidden="true">→</span>
          </button>
          <button className="card" type="button" disabled={!registered} onClick={() => go("sites")}>
            <h2>Sites</h2>
            {registered ? <span className="arrow" aria-hidden="true">→</span> : <span className="small muted">Register first</span>}
          </button>
          <button className="card" type="button" disabled={!registered} onClick={() => go("staff")}>
            <h2>Staff</h2>
            {registered ? <span className="arrow" aria-hidden="true">→</span> : <span className="small muted">Register first</span>}
          </button>
          <button className="card" type="button" disabled={!registered} onClick={() => go("assignQsa")}>
            <h2>Assign QSA</h2>
            {registered ? <span className="arrow" aria-hidden="true">→</span> : <span className="small muted">Register first</span>}
          </button>
        </div>
      </div>
    </section>
  );
}
