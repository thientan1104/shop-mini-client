import ProductCard from "./ProductCard";
import type { Product } from "../data/products";

type Props = {
  title: string;
  items: Product[];
  action?: React.ReactNode;
};

export default function ProductList({ title, items, action }: Props) {
  return (
    <section className="featured-products" aria-label={title}>
      <div className="section-heading">
        <h2>{title}</h2>
        {action ?? <p aria-live="polite">{items.length} sản phẩm</p>}
      </div>
      {items.length === 0 ? (
        <p className="empty">Không tìm thấy sản phẩm phù hợp.</p>
      ) : (
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
