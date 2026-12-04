import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth";
import { apiRequest } from "../api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await apiRequest("/auth/register", { method: "POST", body: JSON.stringify(form) });
      login(data);
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <div className="auth-card">
      <h2>Register</h2>
      <p>Create an account to save your personal skincare plan.</p>
      {error && <p className="alert">{error}</p>}
      <form onSubmit={submit}>
        <label>Name
          <input autoComplete="name" placeholder="Your name" minLength="2" maxLength="60" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        </label>
        <label>Email
          <input type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        </label>
        <label>Password
          <input type="password" autoComplete="new-password" minLength="8" placeholder="At least 8 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
        </label>
        <button className="primary-button" disabled={submitting}>{submitting ? "Creating account..." : "Create account"}</button>
      </form>
      <p>Have account? <Link to="/login">Login</Link></p>
    </div>
  );
}
