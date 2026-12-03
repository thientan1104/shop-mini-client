import { Link, NavLink } from "react-router";
import { useCart } from "../hooks/useCart";
export default function Header() {
  const { count } = useCart();
  return <header className="header"><div className="container header-inner">
    <Link to="/" className="logo"><span className="logo-mark" aria-hidden="true">m</span><span>iMeoShop</span></Link>
    <nav className="nav" aria-label="Điều hướng chính">
      <NavLink to="/" end>Trang chủ</NavLink>
      <NavLink to="/about">Giới thiệu</NavLink>
    </nav>
    <Link to="/cart" className="cart-link">Giỏ hàng <span>{count}</span></Link>
  </div></header>;
}
