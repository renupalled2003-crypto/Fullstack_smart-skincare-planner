export default function ProductCard({ product, recommendationReason }) {
  return (
    <article className="routine-card product-card">
      {product.imageUrl && (
        <img className="product-image" src={product.imageUrl} alt={product.name} loading="lazy" />
      )}
      <div className="product-card-top">
        <span className="category-label">{product.category}</span>
        <span className="product-sparkle" aria-hidden="true">✦</span>
      </div>
      <h2>{product.name}</h2>
      <p>{product.description}</p>
      <div className="product-purpose"><strong>Purpose</strong><span>{product.purpose}</span></div>
      <div className="product-skin-types">
        {(product.suitableSkinTypes || []).map(type => <span className="chip" key={type}>{type}</span>)}
      </div>
      {recommendationReason && <p className="recommendation-reason"><strong>Why it may suit you:</strong> {recommendationReason}</p>}
      <p className="product-usage"><strong>How to use:</strong> {product.usageInstructions}</p>
    </article>
  );
}
