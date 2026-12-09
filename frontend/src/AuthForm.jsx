import { useState } from "react";
import { api, setToken } from "./api";
import Icon from "./Icon";
import Logo from "./Logo";

const FEATURES = [
  { icon: "layout", title: "One board for the team", text: "To Do, Doing, Done and Late, always in sync." },
  { icon: "sparkles", title: "AI breaks it down", text: "Turn a big task into small steps you can start today." },
  { icon: "clock", title: "Nothing slips", text: "Late tasks move to their own column automatically." },
];

function AuthForm({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isRegister = mode === "register";

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isRegister) {
        await api("/auth/register", { method: "POST", body: form });
      }
      const { access_token } = await api("/auth/login", {
        method: "POST",
        form: { username: form.email, password: form.password },
      });
      setToken(access_token);
      onLogin();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    setMode(isRegister ? "login" : "register");
    setError("");
  }

  return (
    <div className="auth-page">
      <header className="auth-top">
        <Logo />
      </header>

      <main className="auth-grid">
        <section className="auth-hero" aria-labelledby="hero-title">
          <p className="eyebrow">For student teams</p>
          <h1 id="hero-title">
            Your team&rsquo;s work.<br />
            <span className="gradient-text">In flow.</span>
          </h1>
          <p className="lead">
            One shared board for every task, and an AI that turns the big, scary ones into small steps.
          </p>
          <ul className="feature-list">
            {FEATURES.map((f) => (
              <li key={f.title}>
                <span className="feature-icon"><Icon name={f.icon} size={20} /></span>
                <span>
                  <strong>{f.title}</strong>
                  <span>{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="auth-card" aria-labelledby="auth-title">
          <h2 id="auth-title">{isRegister ? "Create your account" : "Welcome back"}</h2>
          <p className="muted">{isRegister ? "It takes less than a minute." : "Log in to see your board."}</p>

          <form onSubmit={handleSubmit} noValidate={false}>
            {isRegister && (
              <div className="field">
                <label htmlFor="name">Name</label>
                <input id="name" name="name" required maxLength="60" autoComplete="name"
                  value={form.name} onChange={handleChange} />
              </div>
            )}

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required autoComplete="email" inputMode="email"
                value={form.email} onChange={handleChange} />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" required minLength="8"
                autoComplete={isRegister ? "new-password" : "current-password"}
                aria-describedby={isRegister ? "password-hint" : undefined}
                value={form.password} onChange={handleChange} />
              {isRegister && <p id="password-hint" className="hint">At least 8 characters.</p>}
            </div>

            {error && (
              <p className="inline-error" role="alert">
                <Icon name="alert" size={16} /> {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy ? <span className="spinner" aria-hidden="true" /> : null}
              {busy ? "Please wait" : isRegister ? "Create account" : "Log in"}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "New to TaskFlow?"}{" "}
            <button type="button" className="btn-link" onClick={switchMode}>
              {isRegister ? "Log in" : "Create an account"}
            </button>
          </p>
        </section>
      </main>
    </div>
  );
}

export default AuthForm;
