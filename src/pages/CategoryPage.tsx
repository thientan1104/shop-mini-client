import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import ProductList from "../components/ProductList";
export default function CategoryPage() {
  const { name } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    getProducts().then((data) => { if (active) setProducts(data); })
      .catch((err: Error) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  if (loading) return <p className="container status">Đang tải sản phẩm...</p>;
  if (error) return <p role="alert" className="container status error">{error}</p>;
  return <div className="container"><Link className="text-link" to="/">← Về trang chủ</Link>
    <ProductList title={`Danh mục ${name}`} items={products.filter((p) => p.category === name)} />
  </div>;
}
