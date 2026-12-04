import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api";
import ProductCard from "../components/ProductCard";

const concernOptions = [
  "Acne", "Pimples", "Dark spots", "Pigmentation", "Dryness",
  "Uneven skin tone", "Wrinkles", "Blackheads"
];
const ageGroups = ["Under 18", "18-24", "25-34", "35-44", "45-54", "55+", "Prefer not to say"];
const sensitivities = ["Not sensitive", "Mildly sensitive", "Very sensitive"];
const skinFeels = ["Tight", "Normal", "Oily"];
const oilinessLevels = ["Within 2 hours", "By midday", "By evening", "Rarely"];
const drynessLevels = ["None", "Mild", "Moderate", "Severe"];
const emptyProfile = {
  ageGroup: "Prefer not to say",
  skinFeelAfterWashing: "",
  oilinessLevel: "",
  drynessLevel: "",
  sensitivity: "",
  concerns: [],
  additionalConcerns: "",
  allergies: "",
  notes: ""
};

const skincareTips = {
  Normal: "Keep a simple routine with a gentle cleanser, moisturizer, and broad-spectrum sunscreen in the daytime.",
  Dry: "Choose gentle cleansing and regular moisturizing; apply sunscreen during the day.",
  Oily: "Use a gentle cleanser and lightweight moisturizer; avoid harsh scrubbing and use sunscreen.",
  Combination: "Use gentle products and adjust how much moisturizer you apply to different-feeling areas.",
  Sensitive: "Keep the routine simple, consider fragrance-free products, and patch-test new products before regular use."
};

function suggestedTypeLabel(type) {
  return type ? `${type} Skin` : "";
}

export default function SkinProfile() {
  const [form, setForm] = useState(emptyProfile);
  const [analysis, setAnalysis] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        const [profile, recommended] = await Promise.all([
          apiRequest("/profile"),
          apiRequest("/products/recommended")
        ]);
        if (!active) return;
        if (profile && Object.keys(profile).length) {
          setForm({
            ...emptyProfile,
            ageGroup: profile.ageGroup || emptyProfile.ageGroup,
            skinFeelAfterWashing: profile.skinFeelAfterWashing || "",
            oilinessLevel: profile.oilinessLevel || "",
            drynessLevel: profile.drynessLevel || "",
            sensitivity: ["Not sensitive", "Mildly sensitive", "Very sensitive"].includes(profile.sensitivity)
              ? profile.sensitivity
              : "",
            concerns: Array.isArray(profile.concerns) ? profile.concerns : [],
            additionalConcerns: profile.additionalConcerns || "",
            allergies: profile.allergies || "",
            notes: profile.notes || ""
          });
          if (profile.analysisExplanation && profile.suggestedSkinType && profile.suggestedSkinType !== "Not sure") {
            setAnalysis(profile);
            setRecommendations(recommended.recommendations || []);
          }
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

  function updateForm(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setAnalysis(null);
    setRecommendations([]);
    setMessage("");
  }

  function toggleConcern(concern) {
    setForm(current => ({
      ...current,
      concerns: current.concerns.includes(concern)
        ? current.concerns.filter(item => item !== concern)
        : [...current.concerns, concern]
    }));
    setAnalysis(null);
    setRecommendations([]);
    setMessage("");
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const result = await apiRequest("/profile/analyze", { method: "POST", body: form });
      setAnalysis(result.profile);
      setRecommendations(result.recommendations || []);
      setMessage("Your profile has been saved and your recommendations are up to date.");
    } catch (requestError) {
      setError(requestError.message || "Could not analyze your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page skin-profile-page">
      <span className="eyebrow">GET TO KNOW YOUR SKIN</span>
      <h1>Your skin profile</h1>
      <p>Share what you notice about your skin to get a general, personalized starting point.</p>
      {error && <div className="alert" role="alert">{error}</div>}
      {loading ? <p className="loading">Loading your saved profile...</p> : (
        <form className="routine-form profile-form skin-analysis-form" onSubmit={submit}>
          <div className="form-heading">
            <span className="eyebrow">A FEW QUICK QUESTIONS</span>
            <h2>How does your skin feel?</h2>
            <p>Your answers about oiliness, dryness, and sensitivity guide the analysis. Concerns are used only to tailor product matches.</p>
          </div>
          <div className="two-fields">
            <label>Age group
              <select name="ageGroup" value={form.ageGroup} onChange={updateForm} required>
                {ageGroups.map(group => <option key={group} value={group}>{group}</option>)}
              </select>
            </label>
            <label>After washing your face, your skin feels
              <select name="skinFeelAfterWashing" value={form.skinFeelAfterWashing} onChange={updateForm} required>
                <option value="">Choose one</option>
                {skinFeels.map(value => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <label>How quickly does your face become oily?
              <select name="oilinessLevel" value={form.oilinessLevel} onChange={updateForm} required>
                <option value="">Choose one</option>
                {oilinessLevels.map(value => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <label>How much dryness do you notice?
              <select name="drynessLevel" value={form.drynessLevel} onChange={updateForm} required>
                <option value="">Choose one</option>
                {drynessLevels.map(value => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <label>How sensitive does your skin feel?
              <select name="sensitivity" value={form.sensitivity} onChange={updateForm} required>
                <option value="">Choose one</option>
                {sensitivities.map(value => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
          </div>

          <fieldset className="concern-fieldset">
            <legend>Main skin concerns <span className="optional">(choose any that apply)</span></legend>
            <div className="checkbox-grid">
              {concernOptions.map(concern => (
                <label className="checkbox-option" key={concern}>
                  <input
                    type="checkbox"
                    checked={form.concerns.includes(concern)}
                    onChange={() => toggleConcern(concern)}
                  />
                  <span>{concern}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label>Other concerns <span className="optional">(optional)</span>
            <textarea name="additionalConcerns" value={form.additionalConcerns} onChange={updateForm}
              placeholder="Tell us about any other concerns..." rows="2" maxLength="300" />
          </label>
          <label>Allergies or ingredients to avoid <span className="optional">(optional)</span>
            <input name="allergies" value={form.allergies} onChange={updateForm} maxLength="500" />
          </label>
          <label>Additional notes <span className="optional">(optional)</span>
            <textarea name="notes" value={form.notes} onChange={updateForm} rows="3" maxLength="1500" />
          </label>
          <button className="primary-button analyze-button" disabled={saving}>
            {saving ? "Analyzing your answers..." : "✦ Analyse My Skin"}
          </button>
          {message && <p className="success-message" role="status">{message}</p>}
        </form>
      )}

      {analysis && (
        <section className="analysis-results" aria-live="polite">
          <div className="analysis-result-card">
            <span className="eyebrow">YOUR PERSONAL SKIN SNAPSHOT</span>
            <h2>{suggestedTypeLabel(analysis.suggestedSkinType || analysis.skinType)}</h2>
            <p>{analysis.analysisExplanation}</p>
            <div className="analysis-subsection">
              <h3>Main concerns identified</h3>
              {analysis.concerns?.length || analysis.additionalConcerns ? (
                <div className="concern-chips">
                  {analysis.concerns?.map(concern => <span className="chip" key={concern}>{concern}</span>)}
                  {analysis.additionalConcerns && <span className="chip">{analysis.additionalConcerns}</span>}
                </div>
              ) : <p>No specific concerns selected.</p>}
            </div>
            <div className="analysis-subsection">
              <h3>Gentle skincare tips</h3>
              <p>{skincareTips[analysis.suggestedSkinType || analysis.skinType]}</p>
            </div>
            <p className="analysis-disclaimer">This is a general skincare suggestion, not a medical diagnosis.</p>
          </div>
          <div className="dashboard-heading">
            <div><span className="eyebrow">SELECTED FROM YOUR PRODUCT GUIDE</span><h2>Recommended Products for Your Skin</h2></div>
            <Link to="/recommendations">View all <span aria-hidden="true">→</span></Link>
          </div>
          {recommendations.length ? (
            <div className="product-grid">
              {recommendations.map(item => (
                <ProductCard key={item.product._id} product={item.product} recommendationReason={item.reason} />
              ))}
            </div>
          ) : (
            <div className="empty-state">No products in the catalog currently match this suggested skin type. Your profile is saved; check again after the catalog is updated.</div>
          )}
        </section>
      )}
      <p className="disclaimer">GlowPlan provides educational information only. Patch-test new products and consult a qualified dermatologist about persistent or serious skin concerns.</p>
    </main>
  );
}
