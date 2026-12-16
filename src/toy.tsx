import { createRoot } from "react-dom/client";
import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { formatPrice } from "./utils/format";
import "./toy.css";
const toy = axios.create({
  baseURL: import.meta.env.VITE_TOY_URL || "http://127.0.0.1:4001/api",
  timeout: 10000,
});
toy.interceptors.request.use((r) => {
  const t = sessionStorage.getItem("toy-session");
  if (t) r.headers.Authorization = "Bearer " + t;
  return r;
});
type Product = {
  id: number;
  name: string;
  stock: number;
  price: number;
  minAgeMonths: number;
};
type Line = {
  productId: number;
  name: string;
  price: number;
  quantity: number;
};
type Bill = {
  orderCode: string;
  total: number;
  taxTotal: number;
  shippingFee: number;
};
export function Toy() {
  const [logged, login] = useState(!!sessionStorage.getItem("toy-session")),
    [busy, loading] = useState(true),
    [error, fail] = useState(""),
    [items, set] = useState<Product[]>([]),
    [lines, cart] = useState<Line[]>([]),
    [bill, show] = useState<Bill>(),
    [reg, register] = useState(false);
  async function run(fn: () => Promise<void>) {
    loading(true);
    fail("");
    try {
      await fn();
    } catch (e) {
      if (axios.isAxiosError(e) && e.response?.status === 401) {
        sessionStorage.removeItem("toy-session");
        login(false);
        cart([]);
      }
      fail(
        axios.isAxiosError(e)
          ? e.response?.data?.errors?.[0]?.message ||
              e.response?.data?.message ||
              "Không kết nối được máy chủ"
          : "Không thực hiện được yêu cầu",
      );
    } finally {
      loading(false);
    }
  }
  async function catalog(keyword = "") {
    set(
      (
        await toy.get("/products", {
          params: { keyword: keyword || undefined, limit: 50 },
        })
      ).data.items,
    );
  }
  async function refresh() {
    cart((await toy.get("/cart")).data.items);
  }
  useEffect(() => {
    void Promise.resolve().then(() =>
      run(async () => {
        await catalog();
        if (sessionStorage.getItem("toy-session")) await refresh();
      }),
    );
  }, []);
  const form =
    (fn: (body: Record<string, FormDataEntryValue>) => Promise<void>) =>
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.currentTarget));
      void run(() => fn(f));
    };
  function update(id: number, quantity: number) {
    void run(async () => {
      if (quantity) await toy.put("/cart/items/" + id, { quantity });
      else await toy.delete("/cart/items/" + id);
      await refresh();
      show(undefined);
    });
  }
  return (
    <main>
      <h1>Cửa hàng đồ chơi</h1>
      {error && <p role="alert">{error}</p>}
      {busy && <p>Đang xử lý…</p>}
      <fieldset disabled={busy}>
        {!logged ? (
          <form
            onSubmit={form(async (f) => {
              if (reg) await toy.post("/auth/register", f);
              const r = await toy.post("/auth/login", {
                email: f.email,
                password: f.password,
              });
              sessionStorage.setItem("toy-session", r.data.token);
              login(true);
              await refresh();
            })}
          >
            {reg && <input required name="fullName" placeholder="Họ tên" />}
            <input required name="email" type="email" placeholder="Email" />
            <input
              type="password"
              required
              name="password"
              minLength={8}
              placeholder="Mật khẩu"
            />
            <button>{reg ? "Tạo tài khoản" : "Đăng nhập"}</button>
            <button type="button" onClick={() => register(!reg)}>
              {reg ? "Đã có tài khoản" : "Đăng ký"}
            </button>
          </form>
        ) : (
          <button
            onClick={() => {
              sessionStorage.removeItem("toy-session");
              login(false);
              cart([]);
              show(undefined);
            }}
          >
            Đăng xuất
          </button>
        )}
        {bill && (
          <p role="status">
            Đặt hàng thành công · {bill.orderCode} · Thuế{" "}
            {formatPrice(Number(bill.taxTotal))} · Phí giao{" "}
            {formatPrice(Number(bill.shippingFee))} · Tổng{" "}
            {formatPrice(Number(bill.total))}
          </p>
        )}
        {logged && (
          <section>
            <h2>Giỏ hàng</h2>
            {!busy && !lines.length && <p>Giỏ hàng trống.</p>}
            {lines.map((l) => (
              <p key={l.productId}>
                {l.name} · {formatPrice(l.price * l.quantity)}{" "}
                <button onClick={() => update(l.productId, l.quantity - 1)}>
                  −
                </button>{" "}
                {l.quantity}{" "}
                <button onClick={() => update(l.productId, l.quantity + 1)}>
                  +
                </button>
              </p>
            ))}
            {lines.length > 0 && (
              <form
                onSubmit={form(async (f) => {
                  const { data } = await toy.post("/addresses", f);
                  const r = await toy.post("/orders", { addressId: data.id });
                  show(r.data);
                  cart([]);
                  await catalog();
                })}
              >
                {Object.entries({
                  recipientName: "Người nhận",
                  phone: "Điện thoại",
                  addressLine: "Số nhà, đường",
                  ward: "Phường, xã",
                  province: "Tỉnh, thành phố",
                }).map(([name, label]) => (
                  <input required key={name} name={name} placeholder={label} />
                ))}
                <button>Đặt hàng COD</button>
              </form>
            )}
          </section>
        )}
        <form onSubmit={form((f) => catalog(String(f.keyword)))}>
          <input name="keyword" placeholder="Tên đồ chơi" />
          <button>Tìm kiếm</button>
        </form>
        {!busy && !error && !items.length && <p>Không tìm thấy đồ chơi.</p>}
        <div>
          {items.map((t) => (
            <article key={t.id}>
              <h3>{t.name}</h3>
              <p>
                Từ {t.minAgeMonths} tháng · Còn {t.stock}
              </p>
              <strong>{formatPrice(Number(t.price))}</strong>
              {logged && (
                <button
                  disabled={!t.stock}
                  onClick={() =>
                    update(
                      t.id,
                      1 +
                        (lines.find((l) => l.productId === t.id)?.quantity ||
                          0),
                    )
                  }
                >
                  Thêm vào giỏ
                </button>
              )}
            </article>
          ))}
        </div>
      </fieldset>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Toy />);
