import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Product } from "../data/products";
import { getProductById, getProducts } from "../services/productService";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import ProductList from "../components/ProductList";
export default function ProductDetailPage() {
  const { id } = useParams();
  return <ProductDetail key={id} id={Number(id)} />;
}

function ProductDetail({ id }: { id: number }) {
  const navigate = useNavigate();
  const { add, items } = useCart();
  const [product, setProduct] = useState<Product>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  useEffect(() => {
    let active = true;
    Promise.all([getProductById(id), getProducts()])
      .then(([detail, data]) => {
        if (active) {
          setProduct(detail);
          setProducts(data);
        }
      })
      .catch((err: Error) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  if (loading) return <p className="container status">Đang tải...</p>;
  if (error) return <p role="alert" className="container status error">{error}</p>;
  if (!product) return <div className="container status"><p>Không tìm thấy sản phẩm.</p><Link className="text-link" to="/">← Về trang chủ</Link></div>;
  const alreadyInCart = items.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const remaining = product.stock - alreadyInCart;
  const validQuantity = Number.isInteger(quantity) && quantity >= 1 && quantity <= remaining;
  const handleBuy = () => {
    if (!validQuantity) return;
    add(product, quantity); navigate("/cart");
  };
  return <div className="container">
    <Link className="text-link" to="/">← Về trang chủ</Link>
    <div className="detail">
      <img src={product.image} alt={product.name} />
      <div className="detail-info">
        <Link className="text-link" to={`/category/${encodeURIComponent(product.category)}`}>{product.category}</Link>
        <h1>{product.name}</h1><p>{product.details}</p>
        <p className="product-price detail-price">{formatPrice(product.price)}</p>
        <p>{product.description}</p><p>Còn lại: {product.stock} sản phẩm</p>
        {product.stock > 0 ? <><div className="detail-actions">
          <label>Số lượng <input aria-label="Số lượng mua" type="number" min={1} max={remaining} value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))} /></label>
          <button className="btn product-btn" disabled={!validQuantity} onClick={handleBuy}>Mua ngay</button>
        </div>{!validQuantity && <p className="error">Chọn số lượng từ 1 đến {remaining} (đã có {alreadyInCart} trong giỏ).</p>}</> :
          <span className="stock-label">Hết hàng</span>}
      </div>
    </div>
    <ProductList title="Sản phẩm tương tự" items={products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3)} />
  </div>;
}
