import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import { getProducts, placeOrder } from "../services/productService";
import type { CreatedOrder } from "../services/productService";
import { formatPrice } from "../utils/format";
export default function CartPage() {
  const { items, total, changeQuantity, remove, clear, syncProducts } = useCart();
  const [checkout, setCheckout] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<CreatedOrder>();
  const requestPending = useRef(false);

  useEffect(() => {
    let active = true;
    getProducts()
      .then((products) => { if (active) syncProducts(products); })
      .catch(() => { if (active) setError("Không tải được giá và tồn kho mới nhất. Bạn có thể thử đặt hàng lại khi API hoạt động."); });
    return () => { active = false; };
  }, [syncProducts]);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestPending.current || items.length === 0) return;
    const form = new FormData(event.currentTarget);
    requestPending.current = true;
    setSubmitting(true);
    setError("");
    try {
      const result = await placeOrder({
        customerName: String(form.get("customerName")).trim(),
        phone: String(form.get("phone")).trim(),
        address: String(form.get("address")).trim(),
        items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
      });
      setOrder(result);
      clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không đặt được hàng.");
    } finally {
      requestPending.current = false;
      setSubmitting(false);
    }
  }

  if (order) return <div className="container status">
    <h1>Đặt hàng thành công</h1>
    <p role="status">Đơn hàng #{order.id} đang chờ xác nhận. Tổng tiền {formatPrice(order.total)}.</p>
    <Link className="text-link" to="/">Tiếp tục mua sắm</Link>
  </div>;

  if (items.length === 0) return <div className="container status"><h1>Giỏ hàng</h1>
    <p>Giỏ hàng đang trống.</p><Link className="text-link" to="/">← Tiếp tục mua sắm</Link></div>;
  return <div className="container">
    <div className="section-heading"><h1>Giỏ hàng</h1><button className="link-btn" disabled={submitting} onClick={clear}>Xóa hết</button></div>
    <div className="table-scroll"><table className="cart-table"><thead><tr>
      <th>Sản phẩm</th><th>Đơn giá</th><th>Số lượng</th><th>Thành tiền</th><th><span className="sr-only">Thao tác</span></th>
    </tr></thead><tbody>{items.map(({ product, quantity }) => <tr key={product.id}>
      <td><Link className="text-link" to={`/products/${product.id}`}>{product.name}</Link><p className="product-details">{product.details}</p></td>
      <td>{formatPrice(product.price)}</td><td><div className="qty">
        <button aria-label={`Giảm ${product.name} ${product.details}`} disabled={submitting} onClick={() => changeQuantity(product.id, quantity - 1)}>-</button>
        <span>{quantity}</span>
        <button aria-label={`Tăng ${product.name} ${product.details}`} disabled={submitting || quantity >= product.stock} onClick={() => changeQuantity(product.id, quantity + 1)}>+</button>
      </div></td><td>{formatPrice(product.price * quantity)}</td>
      <td><button className="link-btn" disabled={submitting} onClick={() => remove(product.id)}>Xóa</button></td>
    </tr>)}</tbody></table></div>
    <div className="cart-summary"><span aria-live="polite">Tổng cộng: <strong>{formatPrice(total)}</strong></span>
      {!checkout && <button className="btn product-btn" onClick={() => setCheckout(true)}>Đặt hàng</button>}</div>
    {checkout && <form className="checkout-form" onSubmit={submitOrder}>
      <label className="search-field">Họ tên người nhận
        <input name="customerName" autoComplete="name" required minLength={2} maxLength={100} />
      </label>
      <label className="search-field">Số điện thoại
        <input name="phone" type="tel" autoComplete="tel" required pattern="0[0-9]{9}" />
      </label>
      <label className="search-field">Địa chỉ giao hàng
        <input name="address" autoComplete="street-address" required minLength={5} maxLength={255} />
      </label>
      <button className="btn product-btn" disabled={submitting}>{submitting ? "Đang đặt hàng…" : "Xác nhận đơn hàng"}</button>
    </form>}
    {error && <p className="error" role="alert">{error}</p>}
    <Link className="text-link" to="/">← Tiếp tục mua sắm</Link>
  </div>;
}
