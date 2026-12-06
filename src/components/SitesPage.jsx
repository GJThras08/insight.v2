import { useState } from "react";
import { Crumbs, Modal, PageHead } from "./ui.jsx";

export default function SitesPage({ org, go }) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [county, setCounty] = useState("");
  const [error, setError] = useState("");
  const [openSite, setOpenSite] = useState(null);
  const [pick, setPick] = useState("");
  const formOpen = adding || Boolean(editingId);

  function closeForm() {
    setAdding(false);
    setEditingId(null);
    setName("");
    setCounty("");
    setError("");
  }

  function beginEdit(site) {
    setAdding(false);
    setEditingId(site.id);
    setName(site.name);
    setCounty(site.county || "");
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    const result = editingId ? org.updateSite(editingId, { name, county }) : org.addSite({ name, county });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    closeForm();
  }

  function remove(site) {
    if (!window.confirm(`Remove ${site.name}?`)) return;
    org.removeSite(site.id);
  }

  const staffAt = (id) => org.staff.filter((person) => person.siteId === id).length;

  return (
    <>
      <Crumbs
        items={[
          { label: "Home", onClick: () => go("home") },
          { label: "Sites" },
        ]}
      />
      <PageHead
        title="Sites"
        lede={`A site is a distinct place where ${org.org.name} operates and has its own staff.`}
      />
      {formOpen ? (
        <form className="panel form" onSubmit={submit} style={{ marginBottom: 24 }}>
          <div className="field">
            <label htmlFor="siteName">Site name</label>
            <input
              className="input"
              id="siteName"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label htmlFor="siteCounty">County (optional)</label>
            <input className="input" id="siteCounty" value={county} onChange={(event) => setCounty(event.target.value)} autoComplete="off" />
          </div>
          <p className="error" role="alert">
            {error}
          </p>
          <div className="actions-row" style={{ justifyContent: "flex-start", marginTop: 0 }}>
            <button className="btn" type="submit">
              {editingId ? "Save site" : "Add site"}
            </button>
            <button className="btn secondary" type="button" onClick={closeForm}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div style={{ marginBottom: 24 }}>
          <button className="btn" type="button" onClick={() => setAdding(true)}>
            Add site
          </button>
        </div>
      )}

      {org.sites.length === 0 ? (
        <div className="panel empty-state">
          <h2>No sites yet</h2>
          <p>
            An organization with one location doesn&apos;t need a site. Add one when you operate in a second place with
            its own staff.
          </p>
        </div>
      ) : (
        <div className="panel results-list">
          {org.sites.map((site) => (
            <div className="row-item" key={site.id}>
              <button
                className="row-open"
                type="button"
                onClick={() => {
                  setOpenSite(site);
                  setPick("");
                }}
              >
                <div className="name">{site.name}</div>
                <div className="muted small">
                  {site.county ? `${site.county} County · ` : ""}
                  {staffAt(site.id)} staff
                </div>
              </button>
              <div className="row-actions">
                <button className="btn ghost" type="button" onClick={() => beginEdit(site)}>
                  Edit
                </button>
                <button
                  className="btn ghost"
                  type="button"
                  onClick={() => remove(site)}
                  disabled={staffAt(site.id) > 0}
                  title={staffAt(site.id) > 0 ? "Move or remove this site's staff first" : undefined}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {openSite ? (
        <Modal
          title={openSite.name}
          onClose={() => {
            setOpenSite(null);
            setPick("");
          }}
        >
          <p className="muted" style={{ marginBottom: 16 }}>
            Staff assigned to this site.
          </p>
          {org.staff.filter((person) => person.siteId === openSite.id).length === 0 ? (
            <p>No staff at this site yet.</p>
          ) : (
            <ul className="site-group">
              {org.staff
                .filter((person) => person.siteId === openSite.id)
                .map((person) => (
                  <li key={person.id}>
                    {person.first} {person.last}
                    <span className="muted"> · {person.email}</span>
                  </li>
                ))}
            </ul>
          )}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!pick) return;
              org.assignStaffToSite(pick, openSite.id);
              setPick("");
            }}
            style={{ marginTop: 20 }}
          >
            <div className="field">
              <label htmlFor="assignStaff">Assign staff</label>
              <select className="input" id="assignStaff" value={pick} onChange={(event) => setPick(event.target.value)}>
                <option value="">Select a person</option>
                {org.staff
                  .filter((person) => person.siteId !== openSite.id)
                  .map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.first} {person.last}
                      {" — "}
                      {person.siteId ? org.sites.find((site) => site.id === person.siteId)?.name : org.org.name}
                    </option>
                  ))}
              </select>
            </div>
            <button className="btn" type="submit" disabled={!pick}>
              Assign to this site
            </button>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
