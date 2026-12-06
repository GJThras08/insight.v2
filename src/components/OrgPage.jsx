import { useState } from "react";
import { Crumbs, PageHead } from "./ui.jsx";

export default function OrgPage({ org, go }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const crumbs = <Crumbs items={[{ label: "Home", onClick: () => go("home") }, { label: "Organization" }]} />;

  if (org.org) {
    const registered = new Date(org.org.registeredAt).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    return (
      <>
        {crumbs}
        <PageHead title="Organization" />
        <div className="panel">
          <span className="pill done">Registered</span>
          <h2 style={{ fontSize: 24, margin: "12px 0 4px" }}>{org.org.name}</h2>
          <p className="muted">Registered {registered}</p>
          <div className="stats">
            <div>
              <strong>{org.sites.length}</strong>
              <span>{org.sites.length === 1 ? "site" : "sites"}</span>
            </div>
            <div>
              <strong>{org.staff.length}</strong>
              <span>staff</span>
            </div>
          </div>
          <div className="actions-row" style={{ justifyContent: "flex-start", marginTop: 24 }}>
            <button className="btn secondary" type="button" onClick={() => go("sites")}>
              Manage sites
            </button>
            <button className="btn" type="button" onClick={() => go("staff")}>
              Manage staff
            </button>
          </div>
        </div>
      </>
    );
  }

  function submit(event) {
    event.preventDefault();
    const result = org.registerOrg(name);
    if (!result.ok) setError(result.error);
    else go("home");
  }

  return (
    <>
      {crumbs}
      <PageHead
        title="Register your organization"
        lede="You can register your organization once. Sites and staff are added after."
      />
      <form className="panel form" onSubmit={submit}>
        <div className="field">
          <label htmlFor="orgName">Organization name</label>
          <input
            className="input"
            id="orgName"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            autoComplete="off"
          />
        </div>
        <p className="error" role="alert">
          {error}
        </p>
        <button className="btn" type="submit">
          Register organization
        </button>
      </form>
    </>
  );
}
