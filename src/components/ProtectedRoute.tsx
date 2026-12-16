import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";
export default function ProtectedRoute({ admin = false }: { admin?: boolean }) {
  const { user, loading } = useAuth(),
    loc = useLocation();
  if (loading)
    return <p className="container status">Đang kiểm tra tài khoản…</p>;
  if (!user)
    return (
      <Navigate
        replace
        to="/login"
        state={{ from: loc.pathname + loc.search }}
      />
    );
  if (admin && user.role !== "admin")
    return (
      <p className="container status error">
        Bạn không có quyền truy cập trang này
      </p>
    );
  return <Outlet />;
}
