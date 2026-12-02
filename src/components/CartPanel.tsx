import type { CartItem } from "../utils/cart";
import { calcTotal } from "../utils/cart";
import { formatPrice } from "../utils/format";

type Props = {
  items: CartItem[];
  onChangeQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
  onClose: () => void;
  onClear: () => void;
};

export default function CartPanel({ items, onChangeQuantity, onRemove, onClose, onClear }: Props) {
  return (
    <aside className="cart-panel" aria-labelledby="cart-title">
      <div className="cart-head">
        <h2 id="cart-title">Giỏ hàng</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng giỏ hàng">✕</button>
      </div>
      {items.length === 0 ? (
        <div className="empty">
          <p>Giỏ hàng đang trống.</p>
          <button type="button" className="btn product-btn" onClick={onClose}>Tiếp tục mua sắm</button>
        </div>
      ) : (
        <>
          <button type="button" className="link-btn clear-cart" onClick={onClear}>Xóa hết</button>
          <ul className="cart-list">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="cart-item">
                <div>
                  <strong>{product.name}</strong>
                  <p className="product-details">{product.details}</p>
                  <p>{formatPrice(product.price)}</p>
                </div>
                <div className="cart-item-actions">
                  <div className="qty">
                    <button type="button" aria-label={`Giảm số lượng ${product.name} ${product.details}`} onClick={() => onChangeQuantity(product.id, quantity - 1)}>−</button>
                    <span aria-label="Số lượng">{quantity}</span>
                    <button type="button" aria-label={`Tăng số lượng ${product.name} ${product.details}`} onClick={() => onChangeQuantity(product.id, quantity + 1)} disabled={quantity >= product.stock}>+</button>
                  </div>
                  <button type="button" className="link-btn" onClick={() => onRemove(product.id)}>Xóa</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="cart-total" aria-live="polite">
        <span>Tổng cộng</span>
        <strong>{formatPrice(calcTotal(items))}</strong>
      </div>
    </aside>
  );
}
