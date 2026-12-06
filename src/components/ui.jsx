import { useEffect } from "react";

export function Brand() {
  return (
    <div className="brand">
      <img src="/brand/oask-network.png" alt="OASK network" />
      <span className="wordmark">INSIGHT</span>
    </div>
  );
}

export function Bar({ pct, ok = false }) {
  return (
    <div className={`bar ${ok ? "ok" : ""}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

export function PageHead({ title, lede }) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </div>
  );
}

export function Crumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {items.map((item, index) => (
        <span key={item.label} style={{ display: "contents" }}>
          {index > 0 ? <span className="sep">/</span> : null}
          {item.onClick ? (
            <button className="btn ghost" type="button" onClick={item.onClick}>
              {item.label}
            </button>
          ) : (
            <span>{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Shell({ user, onLogout, scrollKey, children }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [scrollKey]);

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Brand />
          <div className="user">
            <span className="user-chip">{user}</span>
            <button className="btn secondary" type="button" onClick={onLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="page">{children}</main>
      <footer className="footer">
        <img src="/brand/oregonask-logo.png" alt="OregonASK: Afterschool & Summer for Kids Network" />
        <span>INSIGHT</span>
      </footer>
    </>
  );
}
