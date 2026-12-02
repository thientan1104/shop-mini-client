import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";

type Props = {
  product: Product;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: Props) {
  const isOutOfStock = product.stock === 0;

  return (
    <article className="product-card">
      <div className="product-image">
        <img src={product.image} alt={product.name} loading="lazy" width="680" height="528" />
      </div>
      <div className="product-body">
        <div className="product-meta">
          <span className="product-category">{product.category}</span>
          {isOutOfStock && <span className="stock-label">Hết hàng</span>}
        </div>
        <h3>{product.name}</h3>
        <p className="product-details">{product.details}</p>
        <p className="product-price">
          {formatPrice(product.price)}
        </p>
        <button type="button" className="btn product-btn" disabled={isOutOfStock} onClick={() => onAdd(product)}>
          Thêm vào giỏ
        </button>
      </div>
    </article>
  );
}
