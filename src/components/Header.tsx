type Props = {
  cartCount: number;
  onCartClick: () => void;
};

export default function Header({ cartCount, onCartClick }: Props) {
  return (
    <header className="header" id="trang-chu">
      <div className="container header-inner">
        <a href="#trang-chu" className="logo">
          <span className="logo-mark" aria-hidden="true">m</span>
          <span>iMeoShop</span>
        </a>
        <nav className="nav" aria-label="Điều hướng chính">
          <a href="#trang-chu">Trang chủ</a>
          <a href="#featured-products">Sản phẩm</a>
          <a href="#gioi-thieu">Giới thiệu</a>
        </nav>
        <button type="button" className="cart-link" onClick={onCartClick}>
          Giỏ hàng <span>{cartCount}</span>
        </button>
      </div>
    </header>
  );
}
