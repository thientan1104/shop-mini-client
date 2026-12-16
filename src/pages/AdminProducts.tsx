import { useEffect, useState, type FormEvent } from "react";
import {
  getProducts,
  getCategories,
  type Category,
} from "../services/productService";
import type { Product } from "../data/products";
import { api } from "../services/api";
import { formatPrice } from "../utils/format";
export default function AdminProducts() {
  const [cats, setCats] = useState<Category[]>([]),
    [items, setItems] = useState<Product[]>(),
    [edit, select] = useState<Product>(),
    [error, fail] = useState(""),
    [saving, busy] = useState(false),
    [notice, notify] = useState("");
  useEffect(() => {
    Promise.all([getCategories(), getProducts()])
      .then(([c, p]) => {
        setCats(c);
        setItems(p);
      })
      .catch((e) => fail(e.message));
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      body = Object.fromEntries(new FormData(form));
    busy(true);
    fail("");
    notify("");
    try {
      const { data } = edit
        ? await api.put<Product>("/products/" + edit.id, body)
        : await api.post<Product>("/products", body);
      setItems((old) =>
        edit
          ? old?.map((p) => (p.id === data.id ? data : p))
          : [data, ...(old || [])],
      );
      notify((edit ? "Đã cập nhật " : "Đã thêm ") + data.name);
      select(undefined);
      form.reset();
    } catch (e) {
      fail((e as Error).message);
    } finally {
      busy(false);
    }
  }
  async function remove(p: Product) {
    if (!confirm("Xóa " + p.name + "?")) return;
    busy(true);
    fail("");
    notify("");
    try {
      await api.delete("/products/" + p.id);
      setItems((old) => old?.filter((v) => v.id !== p.id));
      if (edit?.id === p.id) select(undefined);
      notify("Đã xóa " + p.name);
    } catch (e) {
      fail((e as Error).message);
    } finally {
      busy(false);
      window.scrollTo(0, 0);
    }
  }
  return (
    <section className="container">
      <h1>Quản trị sản phẩm</h1>
      <form className="account adminform" key={edit?.id || 0} onSubmit={submit}>
        <label>
          Tên sản phẩm
          <input required minLength={2} name="name" defaultValue={edit?.name} />
        </label>
        <label>
          Danh mục
          <select
            required
            name="categoryId"
            defaultValue={edit?.categoryId || ""}
          >
            <option value="">Chọn danh mục</option>
            {cats.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Giá bán (đ)
          <input
            required
            type="number"
            min="0"
            name="price"
            defaultValue={edit?.price}
          />
        </label>
        <label>
          Tồn kho
          <input
            required
            type="number"
            min="0"
            name="stock"
            defaultValue={edit?.stock}
          />
        </label>
        <label>
          Phiên bản
          <input name="details" defaultValue={edit?.details} />
        </label>
        <label>
          Đường dẫn ảnh
          <input name="image" defaultValue={edit?.image} />
        </label>
        <label>
          Mô tả
          <input name="description" defaultValue={edit?.description} />
        </label>
        <div className="actions">
          <button disabled={saving || !items}>
            {edit ? "Lưu thay đổi" : "Thêm sản phẩm"}
          </button>
          {edit && (
            <button type="button" onClick={() => select(undefined)}>
              Hủy
            </button>
          )}
        </div>
      </form>
      {notice && <p role="status">{notice}</p>}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {!items && !error && <p>Đang tải…</p>}
      {items?.length === 0 && <p>Chưa có sản phẩm.</p>}
      <div className="table-scroll">
        <table className="cart-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Giá bán</th>
              <th>Tồn kho</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {items?.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.name} {p.details}
                </td>
                <td>{formatPrice(p.price)}</td>
                <td>{p.stock}</td>
                <td>
                  <button
                    className="link-btn"
                    disabled={saving}
                    onClick={() => {
                      select(p);
                      window.scrollTo(0, 0);
                    }}
                  >
                    Sửa
                  </button>{" "}
                  ·{" "}
                  <button
                    disabled={saving}
                    className="link-btn"
                    onClick={() => remove(p)}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
