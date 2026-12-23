import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../services/api";
import { formatPrice } from "../utils/format";
import type { CreatedOrder } from "../services/productService";
import "../purchases.css";
type Row = Pick<
  CreatedOrder,
  "id" | "status" | "total" | "createdAt" | "items"
> & { customerName?: string };
const next: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipping", "cancelled"],
  shipping: ["done", "cancelled"],
  done: [],
  cancelled: [],
};
import { labels } from "../utils/orderLabels";
export default function Orders({ admin = false }: { admin?: boolean }) {
  const [rows, set] = useState<Row[]>(),
    [error, fail] = useState(""),
    [saving, busy] = useState(false);
  useEffect(() => {
    let active = true;
    api
      .get<Row[]>(admin ? "/orders" : "/orders/my")
      .then((r) => {
        if (active) set(r.data);
      })
      .catch((e) => {
        if (active) fail(e.message);
      });
    return () => {
      active = false;
    };
  }, [admin]);
  async function update(id: number, status: string) {
    if (status === "cancelled" && !confirm("Hủy đơn và hoàn kho?")) return;
    busy(true);
    fail("");
    try {
      await api.patch("/orders/" + id + "/status", { status });
      set(rows?.map((o) => (o.id === id ? { ...o, status } : o)));
    } catch (e) {
      fail((e as Error).message);
    } finally {
      busy(false);
    }
  }

  const [filter, choose] = useState("");
  const [query, search] = useState("");
  const visible = rows?.filter(
    (o) =>
      (!filter || filter === o.status) &&
      ["#" + o.id, o.customerName, ...(o.items ?? []).map((i) => i.name)]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="purchases">
      <header>
        <h1>{admin ? "Quản trị đơn hàng" : "Đơn của tôi"}</h1>
        <input
          type="search"
          aria-label="Tìm đơn hàng"
          placeholder={
            admin ? "Tìm mã đơn, khách, sản phẩm" : "Tìm mã đơn hoặc sản phẩm"
          }
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </header>
      <div className="p-filters">
        {["", ...Object.keys(labels)].map((k) => (
          <button key={k} aria-pressed={filter === k} onClick={() => choose(k)}>
            {labels[k] || "Tất cả"}{" "}
            <b>{rows?.filter((o) => !k || o.status === k).length ?? 0}</b>
          </button>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      {!rows && !error && <p>Đang tải…</p>}
      {!visible?.length && rows && (
        <article>
          {rows.length ? "Không có đơn phù hợp." : "Bạn chưa có đơn hàng."}{" "}
          {rows.length ? (
            <button
              onClick={() => {
                choose("");
                search("");
              }}
            >
              Xóa bộ lọc
            </button>
          ) : (
            <Link to="/">Mua sắm</Link>
          )}
        </article>
      )}
      {visible?.map((o) => {
        const first = o.items?.[0];
        return (
          <article className="p-entry" key={o.id}>
            <div className="p-flex">
              <strong>Đơn #{o.id}</strong>
              <small>{new Date(o.createdAt).toLocaleString("vi-VN")}</small>
              <span className={"badge " + o.status}>{labels[o.status]}</span>
            </div>
            <div className="p-flex p-main">
              {first?.image && <img src={first.image} alt="" />}
              <div className="p-info">
                <b>{first?.name || "Đơn #" + o.id}</b>
                <small>
                  {first?.details}{" "}
                  {o.items?.length > 1
                    ? " + " + (o.items.length - 1) + " mặt hàng khác"
                    : first
                      ? " · SL " + first.quantity
                      : ""}
                </small>
                {admin && <small>{o.customerName}</small>}
              </div>
              <strong>{formatPrice(o.total)}</strong>

              {admin && (
                <select
                  aria-label={"Trạng thái đơn " + o.id}
                  disabled={saving}
                  value={o.status}
                  onChange={(e) => update(o.id, e.target.value)}
                >
                  {[o.status, ...next[o.status]].map((k) => (
                    <option key={k} value={k}>
                      {labels[k]}
                    </option>
                  ))}
                </select>
              )}
              <Link className="p-open" state={{ admin }} to={"/orders/" + o.id}>
                Xem chi tiết →
              </Link>
            </div>
          </article>
        );
      })}
    </section>
  );
}
