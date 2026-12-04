import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import ProductCard from "../components/ProductCard";

const categories = ["All", "Cleanser", "Toner", "Serum", "Moisturizer", "Sunscreen", "Night cream"];
const skinTypes = ["All", "Normal", "Dry", "Oily", "Combination", "Sensitive"];

export default function ProductGuide() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [skinType, setSkinType] = useState("All");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category !== "All") params.set("category", category);
      if (skinType !== "All") params.set("skinType", skinType);
      const query = params.toString();
      try {
        const result = await apiRequest(`/products${query ? `?${query}` : ""}`);
        if (active) {
          setProducts(result);
          setError("");
        }
      } catch (requestError) {
        if (active) setError(requestError.message || "Could not load the product guide.");
      } finally {
        if (active) setLoading(false);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category, skinType]);

  return (
    <main className="page">
      <span className="eyebrow">EXPLORE THE BASICS</span>
      <h1>Product guide</h1>
      <p>Browse gentle, general skincare information. Product suggestions are not medical advice.</p>

      <section className="product-filters" aria-label="Search and filter products">
        <label className="search-field">Search products
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by name or purpose..." />
        </label>
        <label>Category
          <select value={category} onChange={event => setCategory(event.target.value)}>
            {categories.map(option => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label>Suitable for
          <select value={skinType} onChange={event => setSkinType(event.target.value)}>
            {skinTypes.map(option => <option key={option}>{option}</option>)}
          </select>
        </label>
      </section>

      {error && <div className="alert" role="alert">{error}</div>}
      {loading ? <p className="loading">Loading product information...</p> : products.length ? (
        <div className="product-grid">
          {products.map(product => <ProductCard key={product._id} product={product} />)}
        </div>
      ) : (
        <div className="empty-state">No products match these filters. Try changing your search or filters.</div>
      )}
      <p className="disclaimer">Always follow product labels, patch-test new products, and consult a qualified dermatologist about persistent or serious skin concerns.</p>
    </main>
  );
}
