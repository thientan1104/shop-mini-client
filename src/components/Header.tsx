import { useAuth } from "../hooks/useAuth";
import { useNavigate, Link, NavLink } from "react-router";
import { useCart } from "../hooks/useCart";
export default function Header() {
  const { user, logout, loading } = useAuth();
  const nav = useNavigate();
  const { count } = useCart();
  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          <span className="logo-mark" aria-hidden="true">
            m
          </span>
          <span>iMeoShop</span>
        </Link>
        <nav className="nav" aria-label="Điều hướng chính">
          <NavLink to="/" end>
            Trang chủ
          </NavLink>
          <NavLink to="/about">Giới thiệu</NavLink>
          {!loading &&
            (user ? (
              <>
                <NavLink to="/my-orders">Đơn của tôi</NavLink>
                {user.role === "admin" && (
                  <>
                    <NavLink to="/admin/products">Quản trị</NavLink>
                    <NavLink to="/admin/orders">Đơn hàng</NavLink>
                  </>
                )}
                <NavLink to="/password">Đổi mật khẩu</NavLink>
                <button
                  className="link-btn"
                  onClick={() => {
                    logout();
                    nav("/");
                  }}
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login">Đăng nhập</NavLink>
                <NavLink to="/register">Đăng ký</NavLink>
              </>
            ))}
        </nav>
        <Link to="/cart" className="cart-link">
          Giỏ hàng <span>{count}</span>
        </Link>
      </div>
    </header>
  );
}
