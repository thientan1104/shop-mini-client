import { useState } from "react";
import Header from "./components/Header";
import Banner from "./components/Banner";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import CartPanel from "./components/CartPanel";
import Footer from "./components/Footer";
import { products } from "./data/products";
import type { Product } from "./data/products";
import { filterProducts, getCategories } from "./utils/product";
import type { SortOrder } from "./utils/product";
import { addToCart, countItems, removeFromCart, updateQuantity } from "./utils/cart";
import type { CartItem } from "./utils/cart";
import "./App.css";

function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortOrder | "">("");
  const [showCart, setShowCart] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);

  const filteredProducts = filterProducts(products, {
    keyword,
    category: category || undefined,
    sort: sort || undefined,
  });
  const visibleProducts = inStockOnly
    ? filteredProducts.filter((product) => product.stock > 0)
    : filteredProducts;
  const cheapProducts = filterProducts(visibleProducts, { maxPrice: 15000000, sort: sort || "asc" });
  const iphones = filterProducts(visibleProducts, { category: "iPhone" });
  const lowStockProducts = visibleProducts.filter((product) => product.stock >= 1 && product.stock <= 5);

  const handleAdd = (product: Product) => {
    setCart((previous) => {
      const quantity = previous.find((item) => item.product.id === product.id)?.quantity ?? 0;
      if (quantity >= product.stock) return previous;
      return addToCart(previous, product);
    });
    setShowCart(true);
  };

  const handleChangeQuantity = (productId: number, quantity: number) => {
    setCart((previous) => {
      const item = previous.find((entry) => entry.product.id === productId);
      if (!item || quantity > item.product.stock) return previous;
      return updateQuantity(previous, productId, quantity);
    });
  };

  const handleRemove = (productId: number) => {
    setCart((previous) => removeFromCart(previous, productId));
  };

  return (
    <>
      <Header cartCount={countItems(cart)} onCartClick={() => setShowCart((open) => !open)} />
      <main>
        <Banner product={products[0]} />
        <div className="container catalog" id="featured-products">
          <SearchBar
            keyword={keyword}
            category={category}
            sort={sort}
            categories={getCategories(products)}
            inStockOnly={inStockOnly}
            onKeywordChange={setKeyword}
            onCategoryChange={setCategory}
            onSortChange={setSort}
            onInStockChange={setInStockOnly}
          />
          <ProductList title="Sản phẩm" items={visibleProducts} onAdd={handleAdd} />
          <ProductList title="Giá đến 15 triệu đồng" items={cheapProducts} onAdd={handleAdd} />
          <ProductList title="Điện thoại iPhone" items={iphones} onAdd={handleAdd} />
          <ProductList title="Sản phẩm sắp hết hàng" items={lowStockProducts} onAdd={handleAdd} />
        </div>
      </main>
      {showCart && (
        <CartPanel
          items={cart}
          onChangeQuantity={handleChangeQuantity}
          onRemove={handleRemove}
          onClose={() => setShowCart(false)}
          onClear={() => setCart([])}
        />
      )}
      <Footer />
    </>
  );
}

export default App;
