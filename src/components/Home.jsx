import { PageHead } from "./ui.jsx";

export default function Home({ go }) {
  return (
    <>
      <PageHead title="Home" />
      <div className="cards">
        <button className="card" type="button" onClick={() => go("assign")}>
          <h2>QSA</h2>
          <p>Open an assigned QSA and fill it in one practice at a time.</p>
          <span className="arrow" aria-hidden="true">→</span>
        </button>
        <button className="card" type="button" onClick={() => go("reports")}>
          <h2>Data Reports</h2>
          <p>See scores for a QSA after it is 100% submitted.</p>
          <span className="arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </>
  );
}
