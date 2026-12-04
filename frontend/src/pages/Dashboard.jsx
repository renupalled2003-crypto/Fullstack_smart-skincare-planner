import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth";
import { apiRequest } from "../api";
import ProductCard from "../components/ProductCard";
import { isRoutineCompletedToday } from "../utils/routine";

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ routines: [], skinType: "Not analyzed", concerns: [], products: [] });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadSummary() {
      try {
        const [routines, profile, recommended] = await Promise.all([
          apiRequest("/routines"),
          apiRequest("/profile"),
          apiRequest("/products/recommended")
        ]);
        const skinType = profile?.suggestedSkinType && profile.suggestedSkinType !== "Not sure"
          ? profile.suggestedSkinType
          : profile?.skinType && profile.skinType !== "Not sure" ? profile.skinType : "Not analyzed";
        if (active) {
          setSummary({
            routines,
            skinType,
            concerns: [
              ...(Array.isArray(profile?.concerns) ? profile.concerns : []),
              ...(profile?.additionalConcerns ? [profile.additionalConcerns] : [])
            ],
            products: recommended.recommendations || []
          });
        }
      } catch (requestError) {
        if (active) setError(requestError.message || "Could not load your dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadSummary();
    return () => { active = false; };
  }, []);

  const completedRoutines = summary.routines.filter(isRoutineCompletedToday);
  const progress = summary.routines.length
    ? Math.round((completedRoutines.length / summary.routines.length) * 100)
    : 0;
  const morning = summary.routines.filter(routine => routine.timeOfDay === "Morning");
  const evening = summary.routines.filter(routine => routine.timeOfDay === "Evening");

  function RoutinePreview({ title, icon, items }) {
    return (
      <section className="routine-card routine-preview">
        <div className="list-title">
          <span className="round-icon">{icon}</span>
          <div><h2>{title}</h2><p>{items.length} {items.length === 1 ? "step" : "steps"}</p></div>
        </div>
        {items.length ? (
          <ul className="preview-list">
            {items.slice(0, 4).map(item => (
              <li key={item._id}>
                <span className={isRoutineCompletedToday(item) ? "preview-check complete" : "preview-check"}>
                  {isRoutineCompletedToday(item) ? "✓" : "·"}
                </span>
                <span>{item.productName}</span>
                <small>{item.category}</small>
              </li>
            ))}
          </ul>
        ) : <p className="muted-copy">Your routine is ready when you are.</p>}
        <Link className="text-link" to="/routine">View routine <span aria-hidden="true">→</span></Link>
      </section>
    );
  }

  return (
    <main className="page dashboard-page">
      <section className="dashboard-hero">
        <div>
          <span className="eyebrow">A GENTLER DAILY RITUAL</span>
          <h1>Welcome back, {user?.name}</h1>
          <p>Small, consistent steps make it easier to care for your skin.</p>
          <Link className="hero-button" to="/routine">Plan today's routine <span aria-hidden="true">→</span></Link>
        </div>
        <div className="dashboard-flower" aria-hidden="true">✿</div>
      </section>

      {error && <div className="alert" role="alert">{error}</div>}
      {loading ? <p className="loading">Loading your saved skincare plan...</p> : (
        <>
          <section className="stats" aria-label="Your skincare summary">
            <div><span className="stat-icon">♡</span><span><strong>{summary.skinType === "Not analyzed" ? summary.skinType : `${summary.skinType} Skin`}</strong><small>Suggested skin type</small></span></div>
            <div><span className="stat-icon">✦</span><span><strong>{summary.products.length}</strong><small>Recommended products</small></span></div>
            <div><span className="stat-icon">✓</span><span><strong>{completedRoutines.length}/{summary.routines.length}</strong><small>Steps completed today</small></span></div>
            <div className="progress-stat"><span className="stat-icon">✿</span><span><strong>{progress}%</strong><small>Daily progress</small></span></div>
          </section>

          <section className="dashboard-concerns routine-card">
            <div>
              <span className="eyebrow">YOUR PROFILE</span>
              <h2>Main skin concerns</h2>
            </div>
            {summary.concerns.length ? (
              <div className="concern-chips">
                {summary.concerns.map((concern, index) => <span className="chip" key={`${concern}-${index}`}>{concern}</span>)}
              </div>
            ) : <p className="muted-copy">No concerns selected yet.</p>}
            <Link className="text-link" to="/skin-profile">Update skin profile <span aria-hidden="true">→</span></Link>
          </section>

          <div className="dashboard-heading">
            <div><span className="eyebrow">YOUR PLAN</span><h2>Today's routine</h2></div>
            <Link to="/skin-profile">Update skin profile</Link>
          </div>
          <div className="routine-preview-grid">
            <RoutinePreview title="Morning routine" icon="☀" items={morning} />
            <RoutinePreview title="Evening routine" icon="☾" items={evening} />
          </div>

          <div className="dashboard-heading product-heading">
            <div><span className="eyebrow">A LITTLE INSPIRATION</span><h2>Recommended for you</h2></div>
            <Link to="/recommendations">View all recommended products</Link>
          </div>
          {summary.products.length ? (
            <div className="product-grid">
              {summary.products.slice(0, 3).map(item => (
                <ProductCard key={item.product._id} product={item.product} recommendationReason={item.reason} />
              ))}
            </div>
          ) : (
            <div className="empty-state">Analyze your skin profile to see suitable matches from the product catalog. <Link to="/skin-profile">Analyze my skin</Link></div>
          )}

          <nav className="quick-links" aria-label="Quick navigation">
            <Link to="/routine">My routine</Link>
            <Link to="/skin-profile">Skin profile</Link>
            <Link to="/products">Product guide</Link>
            <Link to="/profile">User profile</Link>
          </nav>
          <p className="disclaimer">GlowPlan is an educational organizer, not a medical diagnosis or treatment tool.</p>
        </>
      )}
    </main>
  );
}
