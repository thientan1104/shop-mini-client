import "../purchases.css";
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
    <section className="purchases">
      <Link to={location.state?.admin ? "/admin/orders" : "/my-orders"}>
        ← {location.state?.admin ? "Quản trị đơn hàng" : "Đơn của tôi"}
      </Link>
      {error ? (
        <p role="alert">{error}</p>
      ) : order?.id === Number(id) ? (
        <>
          <header>
            <h1>
              {location.state?.created ? "Đặt hàng thành công · " : ""}Đơn hàng
              #{order.id}
            </h1>
            <small>{new Date(order.createdAt).toLocaleString("vi-VN")}</small>
          </header>
          <article>
            {order.status === "cancelled" ? (
              <b style={{ color: "#ae2636" }}>Đơn hàng đã hủy</b>
            ) : (
              <ol className="p-track">
                {["pending", "confirmed", "shipping", "done"].map(
                  (key, index, steps) => (
                    <li
                      key={key}
                      aria-current={key === order.status ? "step" : undefined}
                      className={
                        index <= steps.indexOf(order.status) ? "reached" : ""
                      }
                    >
                      <b>
                        {index < steps.indexOf(order.status) ? "✓" : index + 1}
                      </b>
                      {labels[key]}
                    </li>
                  ),
                )}
              </ol>
            )}
          </article>
          <div className="p-split">
            <article>
              <h2>Sản phẩm đã đặt</h2>
              {order.items.map((i) => (
                <div className="p-flex p-main" key={i.productId}>
                  {i.image && <img src={i.image} alt="" />}
                  <div className="p-info">
                    <Link to={"/products/" + i.productId}>
                      <b>{i.name}</b>
                    </Link>
                    <small>{i.details}</small>
                    <small>
                      {i.quantity} × {formatPrice(i.unitPrice)}
                    </small>
                  </div>
                  <strong>{formatPrice(i.quantity * i.unitPrice)}</strong>
                </div>
              ))}
              <div className="p-flex p-total">
                Tổng cộng <strong>{formatPrice(order.total)}</strong>
              </div>
            </article>
            <article className="p-address">
              <h2>Thông tin giao hàng</h2>
              <small>Người nhận</small>
              <b>{order.customerName}</b>
              <small>Điện thoại</small>
              {order.phone}
              <small>Địa chỉ</small>
              {order.address}
            </article>
          </div>
          <Link className="p-open" to="/">
            Tiếp tục mua sắm →
          </Link>
        </>
      ) : (
        <p>Đang tải đơn hàng…</p>
      )}
    </section>
  );
}
