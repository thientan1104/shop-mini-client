import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useCart } from "../hooks/useCart";
import { getProducts, placeOrder } from "../services/productService";
import { formatPrice } from "../utils/format";
export default function CartPage({ checkout = false }: { checkout?: boolean }) {
  const { items, total, changeQuantity, remove, clear, syncProducts } =
    useCart();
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
    if (!/^0[0-9]{9}$/.test(String(form.get("phone")).trim()))
      issues.phone = "Nhập 10 chữ số bắt đầu bằng 0";
    if (String(form.get("address")).trim().length < 5)
      issues.address = "Nhập địa chỉ ít nhất 5 ký tự";
    report(issues);
    if (Object.keys(issues).length) return;
    requestPending.current = true;
    setSubmitting(true);
    setError("");
    try {
      const result = await placeOrder({
        customerName: String(form.get("customerName")).trim(),
        phone: String(form.get("phone")).trim(),
        address: String(form.get("address")).trim(),
        items: items.map(({ product, quantity }) => ({
          productId: product.id,
          quantity,
        })),
      });
      navigate("/orders/" + result.id, { replace: true });
      clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không đặt được hàng.");
    } finally {
      requestPending.current = false;
      setSubmitting(false);
    }
  }

  if (items.length === 0)
    return (
      <div className="container status">
        <h1>Giỏ hàng</h1>
        <p>Giỏ hàng đang trống.</p>
        <Link className="text-link" to="/">
          ← Tiếp tục mua sắm
        </Link>
      </div>
    );
  return (
    <div className="container">
      <div className="section-heading">
        <h1>Giỏ hàng</h1>
        <button className="link-btn" disabled={submitting} onClick={clear}>
          Xóa hết
        </button>
      </div>
      <div className="table-scroll">
        <table className="cart-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Đơn giá</th>
              <th>Số lượng</th>
              <th>Thành tiền</th>
              <th>
                <span className="sr-only">Thao tác</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map(({ product, quantity }) => (
              <tr key={product.id}>
                <td>
                  <Link className="text-link" to={`/products/${product.id}`}>
                    {product.name}
                  </Link>
                  <p className="product-details">{product.details}</p>
                </td>
                <td>{formatPrice(product.price)}</td>
                <td>
                  <div className="qty">
                    <button
                      aria-label={`Giảm ${product.name} ${product.details}`}
                      disabled={submitting}
                      onClick={() => changeQuantity(product.id, quantity - 1)}
                    >
                      -
                    </button>
                    <span>{quantity}</span>
                    <button
                      aria-label={`Tăng ${product.name} ${product.details}`}
                      disabled={submitting || quantity >= product.stock}
                      onClick={() => changeQuantity(product.id, quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </td>
                <td>{formatPrice(product.price * quantity)}</td>
                <td>
                  <button
                    className="link-btn"
                    disabled={submitting}
                    onClick={() => remove(product.id)}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="cart-summary">
        <span aria-live="polite">
          Tổng cộng: <strong>{formatPrice(total)}</strong>
        </span>
        {!checkout && (
          <button
            className="btn product-btn"
            onClick={() => navigate("/checkout")}
          >
            Đặt hàng
          </button>
        )}
      </div>
      {checkout && (
        <form noValidate className="checkout-form" onSubmit={submitOrder}>
          <label className="search-field">
            Họ tên người nhận
            <input
              name="customerName"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
            />
            <span className="error">{errors.customerName}</span>
          </label>
          <label className="search-field">
            Số điện thoại
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              pattern="0[0-9]{9}"
            />
            <span className="error">{errors.phone}</span>
          </label>
          <label className="search-field">
            Địa chỉ giao hàng
            <input
              name="address"
              autoComplete="street-address"
              required
              minLength={5}
              maxLength={255}
            />
            <span className="error">{errors.address}</span>
          </label>
          <button className="btn product-btn" disabled={submitting}>
            {submitting ? "Đang đặt hàng…" : "Xác nhận đơn hàng"}
          </button>
        </form>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <Link className="text-link" to="/">
        ← Tiếp tục mua sắm
      </Link>
    </div>
  );
}
