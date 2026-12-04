export default function ProductCard({ product }) {
  return (
    <article className="routine-card product-card">
      <div className="product-card-top">
        <span className="category-label">{product.category}</span>
        <span className="product-sparkle" aria-hidden="true">✦</span>
      </div>
      <h2>{product.name}</h2>
      <p>{product.description}</p>
      <div className="product-purpose"><strong>Purpose</strong><span>{product.purpose}</span></div>
      <div className="product-skin-types">
        {product.suitableSkinTypes.map(type => <span className="chip" key={type}>{type}</span>)}
      </div>
      <p className="product-usage"><strong>How to use:</strong> {product.usageInstructions}</p>
    </article>
  );
}
