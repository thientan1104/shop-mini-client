import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import type { Product } from "../data/products";
import ProductList from "../components/ProductList";
import SearchBar from "../components/SearchBar";
import {
  getCategories,
  getPage,
  getProducts,
  type Category,
  type ProductPage,
} from "../services/productService";
function highlights(products: Product[]) {
  const choices = new Map<string, Product>();
  for (const available of [true, false]) {
    const pool = products.filter((p) => p.stock > 0 === available);
    for (const p of pool) if (!choices.has(p.name)) choices.set(p.name, p);
    for (const p of pool)
      if (choices.get(p.name)?.id !== p.id) choices.set("variant:" + p.id, p);
  }
  return [...choices.values()].slice(0, 4);
}
export default function HomePage() {
  const [params, set] = useSearchParams();
  const [cats, setCats] = useState<Category[]>([]);
  const [data, show] = useState<ProductPage>();
  const [error, fail] = useState("");
  const categoryId = params.get("categoryId") || "";
  const keyword = params.get("keyword") || "";
  const sort = params.get("sort") || "newest";
  const inStock = params.get("inStock") === "1";
  const page = Number(params.get("page") || 1);
  const featured =
    !categoryId &&
    !keyword.trim() &&
    !inStock &&
    sort === "newest" &&
    page === 1 &&
    !params.has("all");
  const [products, setProducts] = useState<Product[]>();
  const groups = cats
    .map((cat) => ({
      ...cat,
      items: highlights(
        (products ?? []).filter((p) => p.categoryId === cat.id),
      ),
    }))
    .filter((g) => g.items.length);
  function change(key: string, value: string) {
    const q = new URLSearchParams(params);
    q.delete("page");
    if (value) q.set(key, value);
    else q.delete(key);
    set(q, { replace: key === "keyword", preventScrollReset: true });
  }
  useEffect(() => {
    getCategories()
      .then((list) => setCats([...list].sort((a, b) => a.id - b.id)))
      .catch((e) => fail(e.message));
  }, []);
  // Đợi người dùng gõ xong và bỏ qua phản hồi cũ.
  useEffect(() => {
    let active = true;
    const timer = setTimeout(
      () => {
        fail("");
        show(undefined);
        if (featured) {
          getProducts()
            .then((items) => {
              if (active) setProducts(items);
            })
            .catch((e) => {
              if (active) fail(e.message);
            });
          return;
        }
        getPage({
          categoryId: categoryId || undefined,
          keyword: keyword.trim() || undefined,
          sort,
          page,
          limit: 8,
          inStock: inStock ? "1" : undefined,
        })
          .then((v) => {
            if (active) show(v);
          })
          .catch((e) => {
            if (active) fail(e.message);
          });
      },
      featured ? 0 : 400,
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [categoryId, keyword, sort, page, inStock, featured]);
  return (
    <>
      <div className="container catalog" id="featured-products">
        {featured ? (
          <header className="selection-title">
            <h1>Sản phẩm tiêu biểu</h1>
            <nav aria-label="Đến danh mục">
              {groups.map((g) => (
                <a key={g.id} href={"#group-" + g.id}>
                  {g.name}
                </a>
              ))}
            </nav>
          </header>
        ) : (
          <button className="selection-link" onClick={() => set({})}>
            ← Sản phẩm tiêu biểu
          </button>
        )}
        <SearchBar
          keyword={keyword}
          category={cats.find((v) => v.id === Number(categoryId))?.name || ""}
          categories={cats.map((v) => v.name)}
          sort={
            sort === "price_asc" ? "asc" : sort === "price_desc" ? "desc" : ""
          }
          inStockOnly={inStock}
          onCategoryChange={(v) =>
            change(
              "categoryId",
              String(cats.find((t) => t.name === v)?.id || ""),
            )
          }
          onKeywordChange={(v) => change("keyword", v)}
          onSortChange={(v) => change("sort", v ? "price_" + v : "")}
          onInStockChange={(v) => change("inStock", v ? "1" : "")}
        />
        {error ? (
          <p role="alert" className="error">
            {error}
          </p>
        ) : featured && products && cats.length ? (
          <div className="selection">
            {groups.map((g) => (
              <div key={g.id} id={"group-" + g.id}>
                <ProductList
                  title={g.name}
                  items={g.items}
                  action={
                    <button
                      className="selection-link"
                      aria-label={"Xem tất cả " + g.name}
                      onClick={() => {
                        set({ categoryId: String(g.id) });
                        window.scrollTo(0, 0);
                      }}
                    >
                      Xem tất cả →
                    </button>
                  }
                />
              </div>
            ))}
            <button
              className="selection-link"
              onClick={() => {
                set({ all: "1" });
                window.scrollTo(0, 0);
              }}
            >
              Xem tất cả sản phẩm →
            </button>
          </div>
        ) : featured || !data ? (
          <p>Đang tải sản phẩm…</p>
        ) : (
          <>
            <ProductList title="Sản phẩm" items={data.items} />
            <div className="pager">
              <button
                disabled={page <= 1}
                onClick={() => change("page", String(page - 1))}
              >
                ← Trước
              </button>
              Trang {data.page}/{data.totalPages} · {data.total} sản phẩm
              <button
                disabled={page >= data.totalPages}
                onClick={() => change("page", String(page + 1))}
              >
                Sau →
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
