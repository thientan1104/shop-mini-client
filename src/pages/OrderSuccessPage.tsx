import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getOrderById, type CreatedOrder } from "../services/productService";
import { formatPrice } from "../utils/format";
export default function OrderSuccessPage() {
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
    <section className="container status">
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : order?.id === Number(id) ? (
        <>
          <h1>Đặt hàng thành công</h1>
          <p>
            Đơn hàng #{order.id} · {order.status}
          </p>
          <p>
            {order.customerName} · {order.phone} · {order.address}
          </p>
          {order.items.map((i) => (
            <p key={i.productId}>
              {i.name} × {i.quantity} · {formatPrice(i.unitPrice * i.quantity)}
            </p>
          ))}
          <h2>Tổng cộng {formatPrice(order.total)}</h2>
        </>
      ) : (
        <p>Đang tải đơn hàng…</p>
      )}
      <Link className="text-link" to="/">
        Tiếp tục mua sắm
      </Link>
    </section>
  );
}
