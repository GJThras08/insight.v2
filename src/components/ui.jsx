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

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="btn ghost" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        {children}
      </div>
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

export function Shell({ user, role, onLogout, scrollKey, children }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [scrollKey]);

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Brand />
          <div className="user">
            <span className="user-chip">{role === "manager" ? `${user} · Manager` : user}</span>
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
