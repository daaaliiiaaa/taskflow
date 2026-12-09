import { useState } from "react";
import { api, setToken } from "./api";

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
    <section className="auth">
      <img className="logo-img" src="/logo.png" alt="TaskFlow" width="283" height="44" />
      <p className="auth-tagline">One board for your student team. AI splits the big tasks.</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>{isRegister ? "Create an account" : "Log in"}</h2>

        {isRegister && (
          <>
            <label htmlFor="name">Name</label>
            <input id="name" name="name" required maxLength="60" autoComplete="name"
              value={form.name} onChange={handleChange} />
          </>
        )}

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email"
          value={form.email} onChange={handleChange} />

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required minLength="8"
          autoComplete={isRegister ? "new-password" : "current-password"}
          value={form.password} onChange={handleChange} />
        {isRegister && <p className="hint">At least 8 characters</p>}

        {error && <p className="form-error" role="alert">{error}</p>}

        <button type="submit" disabled={busy}>
          {busy ? "Please wait…" : isRegister ? "Create account" : "Log in"}
        </button>

        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New here?"}{" "}
          <button type="button" className="link" onClick={switchMode}>
            {isRegister ? "Log in" : "Create an account"}
          </button>
        </p>
      </form>
    </section>
  );
}

export default AuthForm;
