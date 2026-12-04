import { useEffect, useState } from "react";
import { apiRequest } from "../api";

const skinTypes = ["Normal", "Dry", "Oily", "Combination", "Sensitive"];
const concernOptions = ["Acne", "Pimples", "Dark spots", "Pigmentation", "Dryness", "Uneven skin tone", "Blackheads", "Wrinkles"];
const ageGroups = ["Under 18", "18-24", "25-34", "35-44", "45-54", "55+", "Prefer not to say"];
const sensitivityOptions = ["Not sure", "Not sensitive", "Mildly sensitive", "Very sensitive"];
const emptyProfile = {
  skinType: "Normal",
  concerns: [],
  ageGroup: "Prefer not to say",
  sensitivity: "Not sure",
  allergies: "",
  notes: ""
};

export default function SkinProfile() {
  const [form, setForm] = useState(emptyProfile);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        const profile = await apiRequest("/skin-profile");
        if (active && profile && Object.keys(profile).length) {
          setForm({
            ...emptyProfile,
            ...profile,
            concerns: Array.isArray(profile.concerns) ? profile.concerns : profile.concerns ? [profile.concerns] : []
          });
        }
      } catch (requestError) {
        if (active) setError(requestError.message || "Could not load your profile.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => { active = false; };
  }, []);

  function toggleConcern(concern) {
    setForm(current => ({
      ...current,
      concerns: current.concerns.includes(concern)
        ? current.concerns.filter(item => item !== concern)
        : [...current.concerns, concern]
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      await apiRequest("/skin-profile", { method: "PUT", body: form });
      setMessage("Your skin profile has been saved.");
    } catch (requestError) {
      setError(requestError.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <span className="eyebrow">GET TO KNOW YOUR SKIN</span>
      <h1>Skin profile</h1>
      <p>Your profile is private to your account and helps tailor your product guide.</p>
      {error && <div className="alert" role="alert">{error}</div>}
      {loading ? <p className="loading">Loading your saved profile...</p> : (
        <form className="routine-form profile-form" onSubmit={submit}>
          <label>Skin type
            <select value={form.skinType} onChange={event => setForm({ ...form, skinType: event.target.value })} required>
              {skinTypes.map(type => <option key={type}>{type}</option>)}
            </select>
          </label>
          <fieldset className="concern-fieldset">
            <legend>Skin concerns <span className="optional">(choose any that apply)</span></legend>
            <div className="checkbox-grid">
              {concernOptions.map(concern => (
                <label className="checkbox-option" key={concern}>
                  <input type="checkbox" checked={form.concerns.includes(concern)} onChange={() => toggleConcern(concern)} />
                  <span>{concern}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="two-fields">
            <label>Age group
              <select value={form.ageGroup} onChange={event => setForm({ ...form, ageGroup: event.target.value })}>
                {ageGroups.map(group => <option key={group}>{group}</option>)}
              </select>
            </label>
            <label>Skin sensitivity
              <select value={form.sensitivity} onChange={event => setForm({ ...form, sensitivity: event.target.value })}>
                {sensitivityOptions.map(option => <option key={option}>{option}</option>)}
              </select>
            </label>
          </div>
          <label>Allergies or ingredients to avoid <span className="optional">(optional)</span>
            <input value={form.allergies} onChange={event => setForm({ ...form, allergies: event.target.value })} maxLength="500" />
          </label>
          <label>Additional notes <span className="optional">(optional)</span>
            <textarea value={form.notes} onChange={event => setForm({ ...form, notes: event.target.value })} rows="4" maxLength="1500" />
          </label>
          <button className="primary-button" disabled={saving}>{saving ? "Saving..." : "Save skin profile"}</button>
          {message && <p className="success-message" role="status">{message}</p>}
        </form>
      )}
      <p className="disclaimer">GlowPlan is an educational organizer, not a medical diagnosis or treatment tool.</p>
    </main>
  );
}
