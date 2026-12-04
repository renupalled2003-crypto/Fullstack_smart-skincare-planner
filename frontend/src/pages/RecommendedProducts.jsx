import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api";
import ProductCard from "../components/ProductCard";

export default function RecommendedProducts() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/products/recommended")
      .then(result => {
        if (active) setRecommendations(result.recommendations || []);
      })
      .catch(requestError => {
        if (active) setError(requestError.message || "Could not load your recommendations.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <main className="page">
      <span className="eyebrow">PERSONALIZED FROM YOUR SAVED PROFILE</span>
      <h1>Recommended Products for Your Skin</h1>
      <p>Recommendations are selected from the product guide and refreshed whenever you analyze an updated profile.</p>
      {error && <div className="alert" role="alert">{error}</div>}
      {loading ? <p className="loading">Finding your saved recommendations...</p> : recommendations.length ? (
        <div className="product-grid">
          {recommendations.map(item => (
            <ProductCard key={item.product._id} product={item.product} recommendationReason={item.reason} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          Analyze your skin profile to see product matches from the catalog. <Link to="/skin-profile">Update your skin profile</Link>
        </div>
      )}
      <p className="disclaimer">Product suggestions are general educational information, not medical advice or a diagnosis.</p>
    </main>
  );
}
