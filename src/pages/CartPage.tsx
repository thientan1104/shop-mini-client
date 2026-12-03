import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";
export default function CartPage() {
  const { items, total, changeQuantity, remove, clear } = useCart();
  if (items.length === 0) return <div className="container status"><h1>Giỏ hàng</h1>
    <p>Giỏ hàng đang trống.</p><Link className="text-link" to="/">← Tiếp tục mua sắm</Link></div>;
  return <div className="container">
    <div className="section-heading"><h1>Giỏ hàng</h1><button className="link-btn" onClick={clear}>Xóa hết</button></div>
    <div className="table-scroll"><table className="cart-table"><thead><tr>
      <th>Sản phẩm</th><th>Đơn giá</th><th>Số lượng</th><th>Thành tiền</th><th><span className="sr-only">Thao tác</span></th>
    </tr></thead><tbody>{items.map(({ product, quantity }) => <tr key={product.id}>
      <td><Link className="text-link" to={`/products/${product.id}`}>{product.name}</Link><p className="product-details">{product.details}</p></td>
      <td>{formatPrice(product.price)}</td><td><div className="qty">
        <button aria-label={`Giảm ${product.name} ${product.details}`} onClick={() => changeQuantity(product.id, quantity - 1)}>−</button>
        <span>{quantity}</span>
        <button aria-label={`Tăng ${product.name} ${product.details}`} disabled={quantity >= product.stock} onClick={() => changeQuantity(product.id, quantity + 1)}>+</button>
      </div></td><td>{formatPrice(product.price * quantity)}</td>
      <td><button className="link-btn" onClick={() => remove(product.id)}>Xóa</button></td>
    </tr>)}</tbody></table></div>
    <div className="cart-summary"><span aria-live="polite">Tổng cộng: <strong>{formatPrice(total)}</strong></span>
      <button className="btn" disabled>Đặt hàng (buổi 7)</button></div>
    <Link className="text-link" to="/">← Tiếp tục mua sắm</Link>
  </div>;
}
