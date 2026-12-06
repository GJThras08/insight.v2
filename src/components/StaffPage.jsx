import { useState } from "react";
import { STAFF_PASSWORD } from "../data.js";
import { completedQsaCount } from "../useQsa.js";
import { Crumbs, Modal, PageHead } from "./ui.jsx";

const blank = { first: "", last: "", email: "", siteId: "" };

export default function StaffPage({ org, content, go }) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);
  const [detail, setDetail] = useState(null);
  const areaCodes = (content?.areas || []).map((area) => area.code);

  function change(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  }

  function closeForm() {
    setAdding(false);
    setEditingId(null);
    setForm(blank);
    setError("");
  }

  function beginEdit(person) {
    setCreated(null);
    setAdding(false);
    setEditingId(person.id);
    setForm({ first: person.first, last: person.last, email: person.email, siteId: person.siteId || "" });
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    const result = editingId ? org.updateStaff(editingId, form) : org.addStaff(form);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (!editingId) setCreated(result.person);
    closeForm();
  }

  function remove(person) {
    if (!window.confirm(`Remove ${person.first} ${person.last}? Their account will stop working.`)) return;
    org.removeStaff(person.id);
    if (detail?.id === person.id) setDetail(null);
  }

  const siteName = (id) => org.sites.find((site) => site.id === id)?.name || org.org.name;
  const place = (person) => (person.siteId ? siteName(person.siteId) : org.org.name);

  return (
    <>
      <Crumbs
        items={[
          { label: "Home", onClick: () => go("home") },
          { label: "Staff" },
        ]}
      />
      <PageHead title="Staff" lede={`People in ${org.org.name}. Each belongs to the organization or to one site.`} />

      {created ? (
        <div className="complete-banner" style={{ alignItems: "flex-start" }}>
          <div>
            <h2>
              Account created for {created.first} {created.last}
            </h2>
            <p className="muted">
              Username: <strong>{created.username}</strong> · Temporary password: <strong>{STAFF_PASSWORD}</strong>
            </p>
            <p className="muted small">In this beta they can sign in from this browser.</p>
          </div>
          <button className="btn secondary" type="button" onClick={() => setCreated(null)}>
            Done
          </button>
        </div>
      ) : null}

      {adding || editingId ? (
        <form className="panel form" onSubmit={submit} style={{ marginBottom: 24 }}>
          <div className="field-row">
            <div className="field">
              <label htmlFor="first">First name</label>
              <input className="input" id="first" value={form.first} onChange={(event) => change("first", event.target.value)} autoComplete="off" />
            </div>
            <div className="field">
              <label htmlFor="last">Last name</label>
              <input className="input" id="last" value={form.last} onChange={(event) => change("last", event.target.value)} autoComplete="off" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              className="input"
              id="email"
              type="email"
              value={form.email}
              onChange={(event) => change("email", event.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label htmlFor="site">Belongs to</label>
            <select className="input" id="site" value={form.siteId} onChange={(event) => change("siteId", event.target.value)}>
              <option value="">{org.org.name} (organization)</option>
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
          <div className="actions-row" style={{ justifyContent: "flex-start", marginTop: 0 }}>
            <button className="btn" type="submit">
              {editingId ? "Save staff" : "Create staff account"}
            </button>
            <button className="btn secondary" type="button" onClick={closeForm}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="toolbar">
          <button
            className="btn"
            type="button"
            onClick={() => {
              setAdding(true);
              setCreated(null);
            }}
          >
            Add staff
          </button>
        </div>
      )}

      {org.staff.length === 0 ? (
        <div className="panel empty-state">
          <h2>No staff yet</h2>
          <p>Add staff to give them an account and assign them to a site or to the organization.</p>
        </div>
      ) : (
        <div className="panel results-list">
          {org.staff.map((person) => (
            <div className="row-item" key={person.id}>
              <button className="row-open" type="button" onClick={() => setDetail(person)}>
                <div className="name">
                  {person.first} {person.last}
                </div>
                <div className="muted small">
                  {person.email} · {place(person)}
                </div>
              </button>
              <div className="row-actions">
                <button className="btn ghost" type="button" onClick={() => beginEdit(person)}>
                  Edit
                </button>
                <button className="btn ghost" type="button" onClick={() => remove(person)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {detail ? (
        <Modal title={`${detail.first} ${detail.last}`} onClose={() => setDetail(null)}>
          <div className="detail-grid">
            <div>
              <span>Name</span>
              <strong>
                {detail.first} {detail.last}
              </strong>
            </div>
            <div>
              <span>Email</span>
              <strong>{detail.email}</strong>
            </div>
            <div>
              <span>Assigned to</span>
              <strong>{place(detail)}</strong>
            </div>
            <div>
              <span>QSAs completed</span>
              <strong>{completedQsaCount(detail.username, areaCodes)}</strong>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
