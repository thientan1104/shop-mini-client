import { Link } from "react-router";
export default function NotFoundPage() {
  return <div className="container status"><h1>404 – Không tìm thấy trang</h1>
    <Link className="text-link" to="/">← Về trang chủ</Link></div>;
}
