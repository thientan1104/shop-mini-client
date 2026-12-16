import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import Banner from "../components/Banner";
import ProductList from "../components/ProductList";
import SearchBar from "../components/SearchBar";
import {
  getCategories,
  getPage,
  type Category,
  type ProductPage,
} from "../services/productService";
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
  function change(key: string, value: string) {
    const q = new URLSearchParams(params);
    q.delete("page");
    if (value) q.set(key, value);
    else q.delete(key);
    set(q, { replace: key === "keyword", preventScrollReset: true });
  }
  useEffect(() => {
    getCategories()
      .then(setCats)
      .catch((e) => fail(e.message));
  }, []);
  // Đợi người dùng gõ xong và bỏ qua phản hồi cũ.
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      fail("");
      show(undefined);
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
    }, 400);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [categoryId, keyword, sort, page, inStock]);
  return (
    <>
      {
        <div>
          {!params.size && data?.items[0] && <Banner product={data.items[0]} />}
        </div>
      }
      <div className="container catalog" id="featured-products">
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
        ) : !data ? (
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
