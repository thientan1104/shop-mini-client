import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../services/api";
import { formatPrice } from "../utils/format";
type Row = {
  id: number;
  status: string;
  total: number;
  customerName?: string;
  createdAt: string;
};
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
  return (
    <section className="container history">
      <h1>{admin ? "Quản trị đơn hàng" : "Đơn của tôi"}</h1>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {!rows && !error && <p>Đang tải…</p>}
      {rows?.length === 0 && <p>Chưa có đơn hàng.</p>}
      {rows?.map((o) => (
        <article className="orderrow" key={o.id}>
          <div>
            <Link className="text-link" to={"/orders/" + o.id}>
              Đơn #{o.id}
            </Link>
            <small>
              {o.customerName} {new Date(o.createdAt).toLocaleString("vi-VN")}
            </small>
          </div>
          <strong>{formatPrice(o.total)}</strong>
          {admin ? (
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
          ) : (
            <span className={"badge " + o.status}>{labels[o.status]}</span>
          )}
          <Link className="view-order" to={"/orders/" + o.id}>
            Chi tiết →
          </Link>
        </article>
      ))}
    </section>
  );
}
