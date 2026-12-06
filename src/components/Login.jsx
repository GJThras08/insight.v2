import { useState } from "react";
import { findAccount } from "../accounts.js";
import { Brand } from "./ui.jsx";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    const name = username.trim().toLowerCase();
    if (!findAccount(name, password)) {
      setError("That username and password do not match.");
      return;
    }
    onLogin(name);
  }

  return (
    <div className="login-wrap">
      <div className="login-grid">
      <form className="panel login" onSubmit={submit}>
        <Brand />
        <h1>Sign in</h1>
        <div className="field">
          <label htmlFor="username">Username</label>
          <input
            className="input"
            id="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            className="input"
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
        <p className="error" role="alert">
          {error}
        </p>
        <button className="btn" type="submit">
          Sign in
        </button>
      </form>
      </div>
    </div>
  );
}
