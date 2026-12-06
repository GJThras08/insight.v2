import { useState } from "react";
import { Crumbs, PageHead } from "./ui.jsx";

export default function AssignQsa({ org, go }) {
  const [name, setName] = useState("");
  const [scope, setScope] = useState("org");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    const result = org.addQsa({
      name,
      scope: scope === "org" ? "org" : "site",
      siteId: scope === "org" ? null : scope,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setName("");
    setScope("org");
    setError("");
  }

  function remove(item) {
    if (!window.confirm(`Remove ${item.name}? Staff will no longer see it.`)) return;
    org.removeQsa(item.id);
  }

  const scopeLabel = (item) =>
    item.scope === "site" ? org.sites.find((site) => site.id === item.siteId)?.name || "Site" : "Whole organization";

  return (
    <>
      <Crumbs
        items={[
          { label: "Home", onClick: () => go("home") },
          { label: "Assign QSA" },
        ]}
      />
      <PageHead
        title="Assign QSA"
        lede={`Give it a title, then assign it to all of ${org.org.name} or to one site.`}
      />
      <form className="panel form" onSubmit={submit} style={{ marginBottom: 24 }}>
        <div className="field">
          <label htmlFor="qsaTitle">Title</label>
          <input
            className="input"
            id="qsaTitle"
            value={name}
            placeholder="QSA for 1.26"
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            autoComplete="off"
          />
        </div>
        <div className="field">
          <label htmlFor="qsaScope">Assign to</label>
          <select className="input" id="qsaScope" value={scope} onChange={(event) => setScope(event.target.value)}>
            <option value="org">Whole organization</option>
            {org.sites.map((site) => (
              <option key={site.id} value={site.id}>
                {site.name}
              </option>
            ))}
          </select>
        </div>
        <p className="error" role="alert">
          {error}
        </p>
        <button className="btn" type="submit">
          Assign QSA
        </button>
      </form>

      {(org.qsas || []).length === 0 ? (
        <div className="panel empty-state">
          <h2>No QSAs assigned</h2>
          <p>Assigned QSAs show up for the staff they cover.</p>
        </div>
      ) : (
        <div className="panel results-list">
          {org.qsas.map((item) => (
            <div className="row-item" key={item.id}>
              <div>
                <div className="name">{item.name}</div>
                <div className="muted small">{scopeLabel(item)}</div>
              </div>
              <button className="btn ghost" type="button" onClick={() => remove(item)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
