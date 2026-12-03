import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const { add, items } = useCart();
  const inCart = items.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const isOutOfStock = product.stock === 0;

  return (
    <article className="product-card">
      <Link className="product-image" to={`/products/${product.id}`}>
        <img src={product.image} alt={product.name} loading="lazy" width="680" height="528" />
      </Link>
      <div className="product-body">
        <div className="product-meta">
          <span className="product-category">{product.category}</span>
          {isOutOfStock && <span className="stock-label">Hết hàng</span>}
        </div>
        <Link to={`/products/${product.id}`}><h3>{product.name}</h3></Link>
        <p className="product-details">{product.details}</p>
        <p className="product-price">
          {formatPrice(product.price)}
        </p>
        <button type="button" className="btn product-btn" disabled={isOutOfStock || inCart >= product.stock} onClick={() => add(product)}>
          Thêm vào giỏ
        </button>
      </div>
    </article>
  );
}
