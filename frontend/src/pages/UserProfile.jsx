import { useState } from "react";
import { useAuth } from "../auth";
import { apiRequest } from "../api";

export default function UserProfile() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const result = await apiRequest("/auth/me", { method: "PUT", body: { name } });
      updateUser(result.user);
      setName(result.user.name);
      setMessage("Your account profile has been updated.");
    } catch (requestError) {
      setError(requestError.message || "Could not update your account.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <span className="eyebrow">YOUR ACCOUNT</span>
      <h1>User profile</h1>
      <p>Update your account name. Your email is used as your sign-in address.</p>
      {error && <div className="alert" role="alert">{error}</div>}
      <form className="routine-form profile-form" onSubmit={submit}>
        <label>Name
          <input value={name} onChange={event => setName(event.target.value)} minLength="2" maxLength="60" required />
        </label>
        <label>Email
          <input value={user?.email || ""} type="email" readOnly />
        </label>
        <button className="primary-button" disabled={saving}>{saving ? "Saving..." : "Save account changes"}</button>
        {message && <p className="success-message" role="status">{message}</p>}
      </form>
    </main>
  );
}
