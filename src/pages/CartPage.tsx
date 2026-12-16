import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { getProducts, placeOrder } from "../services/productService";
import { formatPrice } from "../utils/format";
export default function CartPage({ checkout = false }: { checkout?: boolean }) {
  const { items, total, changeQuantity, remove, clear, syncProducts } =
    useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [errors, report] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const requestPending = useRef(false);

  useEffect(() => {
    let active = true;
    getProducts()
      .then((products) => {
        if (active) syncProducts(products);
      })
      .catch(() => {
        if (active)
          setError(
            "Không tải được giá và tồn kho mới nhất. Bạn có thể thử đặt hàng lại khi API hoạt động.",
          );
      });
    return () => {
      active = false;
    };
  }, [syncProducts]);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestPending.current || items.length === 0) return;
    const form = new FormData(event.currentTarget);
    const issues: Record<string, string> = {};
    if (String(form.get("customerName")).trim().length < 2)
      issues.customerName = "Họ tên tối thiểu 2 ký tự";
    if (!/^0[0-9]{9}$/.test(String(form.get("phone")).replace(/[ .-]/g, "")))
      issues.phone = "Nhập 10 chữ số bắt đầu bằng 0";
    if (String(form.get("address")).trim().length < 5)
      issues.address = "Nhập địa chỉ ít nhất 5 ký tự";
    report(issues);
    const first = Object.keys(issues)[0];
    if (first) {
      event.currentTarget
        .querySelector<HTMLElement>('[name="' + first + '"]')
        ?.focus();
      return;
    }
    requestPending.current = true;
    setSubmitting(true);
    setError("");
    try {
      const result = await placeOrder({
        customerName: String(form.get("customerName")).trim(),
        phone: String(form.get("phone")).replace(/[ .-]/g, ""),
        address: String(form.get("address")).trim(),
        items: items.map(({ product, quantity }) => ({
          productId: product.id,
          quantity,
        })),
      });
      navigate("/orders/" + result.id, {
        replace: true,
        state: { created: true },
      });
      clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không đặt được hàng.");
    } finally {
      requestPending.current = false;
      setSubmitting(false);
    }
  }

  if (!items.length)
    return (
      <section className="sheet centered">
        <h1>Giỏ hàng đang trống</h1>
        <Link className="primary" to="/">
          Khám phá sản phẩm
        </Link>
      </section>
    );
  const summary = (
    <section className="sheet basket">
      <div className="spread">
        <h2>{checkout ? "Đơn hàng của bạn" : "Sản phẩm"}</h2>
        {checkout ? (
          <Link className="text-link" to="/cart">
            Chỉnh sửa
          </Link>
        ) : (
          <button className="link-btn" onClick={clear}>
            Xóa hết
          </button>
        )}
      </div>
      {items.map(({ product: p, quantity: q }) => (
        <article className="basket-item" key={p.id}>
          <img src={p.image} alt="" />
          <div>
            <Link to={"/products/" + p.id}>
              <b>{p.name}</b>
            </Link>
            <small>{p.details}</small>
            {checkout ? (
              <small>
                {q} × {formatPrice(p.price)}
              </small>
            ) : (
              <div className="qty">
                <button
                  aria-label={"Giảm " + p.name}
                  onClick={() => changeQuantity(p.id, q - 1)}
                >
                  −
                </button>
                {q}
                <button
                  disabled={q >= p.stock}
                  aria-label={"Tăng " + p.name}
                  onClick={() => changeQuantity(p.id, q + 1)}
                >
                  +
                </button>
                <button
                  className="link-btn remove"
                  onClick={() => remove(p.id)}
                >
                  Xóa
                </button>
              </div>
            )}
          </div>
          <strong>{formatPrice(p.price * q)}</strong>
        </article>
      ))}
      <div className="spread total" aria-live="polite">
        Tổng cộng <strong>{formatPrice(total)}</strong>
      </div>
      {!checkout && (
        <button className="primary" onClick={() => navigate("/checkout")}>
          Đặt hàng
        </button>
      )}
    </section>
  );
  return (
    <section className="purchase">
      <h1>{checkout ? "Thanh toán" : "Giỏ hàng"}</h1>
      <div className={checkout ? "checkout-grid" : "cart-center"}>
        {summary}
        {checkout && (
          <form className="sheet delivery" noValidate onSubmit={submitOrder}>
            <h2>Thông tin giao hàng</h2>
            {[
              ["customerName", "Họ tên người nhận", "Nguyễn Văn An", "name"],
              ["phone", "Số điện thoại", "090 123 4567", "tel"],
              [
                "address",
                "Địa chỉ giao hàng",
                "Số nhà, tên đường, phường/xã, tỉnh/thành phố",
                "street-address",
              ],
            ].map(([name, label, placeholder, autoComplete]) => {
              const props = {
                name,
                placeholder,
                autoComplete,
                required: true,
                disabled: submitting,
                "aria-invalid": !!errors[name],
                "aria-describedby": name + "-error",
                onInput: () => {
                  if (errors[name]) report({ ...errors, [name]: "" });
                },
              };
              return (
                <label key={name}>
                  {label}
                  {name === "address" ? (
                    <textarea {...props} rows={3} maxLength={255} />
                  ) : (
                    <input
                      {...props}
                      type={name === "phone" ? "tel" : "text"}
                      maxLength={name === "phone" ? 15 : 100}
                      defaultValue={
                        name === "customerName" ? user?.fullName : undefined
                      }
                    />
                  )}
                  <span className="error" role="alert" id={name + "-error"}>
                    {errors[name]}
                  </span>
                </label>
              );
            })}
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            <button className="primary" disabled={submitting}>
              {submitting ? "Đang đặt hàng…" : "Xác nhận đơn hàng"}
            </button>
          </form>
        )}
      </div>
      {!checkout && error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <Link className="text-link" to="/">
        ← Tiếp tục mua sắm
      </Link>
    </section>
  );
}
