import { labels } from "../utils/orderLabels";
import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router";
import { getOrderById, type CreatedOrder } from "../services/productService";
import { formatPrice } from "../utils/format";
export default function OrderSuccessPage() {
  const location = useLocation();
  const { id } = useParams();
  const [order, set] = useState<CreatedOrder>();
  const [error, fail] = useState("");
  useEffect(() => {
    let active = true;
    getOrderById(Number(id))
      .then((v) => {
        if (active) set(v);
      })
      .catch((e) => {
        if (active) fail(e.message);
      });
    return () => {
      active = false;
    };
  }, [id]);
  return (
    <section className="sheet receipt">
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : order?.id === Number(id) ? (
        <>
          {location.state?.created && (
            <div className="check" aria-hidden="true">
              ✓
            </div>
          )}
          <h1>
            {location.state?.created
              ? "Đặt hàng thành công"
              : "Chi tiết đơn hàng"}
          </h1>
          <div className="receipt-id">
            Đơn hàng #{order.id}{" "}
            <span className={"badge " + order.status}>
              {labels[order.status]}
            </span>
          </div>
          <section>
            <h2>Thông tin giao hàng</h2>
            <b>{order.customerName}</b>
            <p>{order.phone}</p>
            <p>{order.address}</p>
          </section>
          {order.items.map((i) => (
            <div className="spread line" key={i.productId}>
              <div>
                <b>{i.name}</b>
                <small>
                  {i.quantity} × {formatPrice(i.unitPrice)}
                </small>
              </div>
              <strong>{formatPrice(i.quantity * i.unitPrice)}</strong>
            </div>
          ))}
          <div className="spread total">
            Tổng cộng <strong>{formatPrice(order.total)}</strong>
          </div>
        </>
      ) : (
        <p>Đang tải đơn hàng…</p>
      )}
      <Link className="primary" to="/my-orders">
        Đơn của tôi
      </Link>
      <Link className="text-link" to="/">
        Tiếp tục mua sắm
      </Link>
    </section>
  );
}
