import { useEffect, useState } from "react";
import Banner from "../components/Banner";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import { filterProducts, getCategories } from "../utils/product";
import type { SortOrder } from "../utils/product";
export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortOrder | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);
  useEffect(() => {
    let active = true;
    getProducts().then((data) => { if (active) setProducts(data); })
      .catch((err: Error) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  if (loading) return <p className="container status">Đang tải sản phẩm...</p>;
  if (error) return <p role="alert" className="container status error">{error}</p>;
  const filtered = filterProducts(products, { keyword, category: category || undefined, sort: sort || undefined });
  const visible = inStockOnly ? filtered.filter((p) => p.stock > 0) : filtered;
  return <>
    {products[0] && <Banner product={products[0]} />}
    <div className="container catalog" id="featured-products">
      <SearchBar keyword={keyword} category={category} sort={sort} categories={getCategories(products)}
        inStockOnly={inStockOnly} onKeywordChange={setKeyword} onCategoryChange={setCategory}
        onSortChange={setSort} onInStockChange={setInStockOnly} />
      <ProductList title="Sản phẩm" items={visible} />
      <ProductList title="Giá đến 15 triệu đồng" items={filterProducts(visible, { maxPrice: 15000000, sort: sort || "asc" })} />
      <ProductList title="Điện thoại iPhone" items={filterProducts(visible, { category: "iPhone" })} />
      <ProductList title="Sản phẩm sắp hết hàng" items={visible.filter((p) => p.stock >= 1 && p.stock <= 5)} />
    </div>
  </>;
}
