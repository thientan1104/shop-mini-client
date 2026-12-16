import { Link, useLocation, useNavigate } from "react-router";
import { useState, type FormEvent } from "react";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
export default function AccountPage() {
  const { pathname, state } = useLocation(),
    nav = useNavigate(),
    { save } = useAuth();
  const reg = pathname === "/register",
    change = pathname === "/password";
  const title = reg ? "Đăng ký" : change ? "Đổi mật khẩu" : "Đăng nhập";
  const [visible, toggle] = useState(false);
  const [error, fail] = useState(""),
    [loading, busy] = useState(false),
    [done, success] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      f = new FormData(form),
      password = String(f.get("password"));
    fail("");
    success(false);
    if ((reg || change) && password !== f.get("confirm"))
      return fail("Mật khẩu xác nhận không khớp");
    busy(true);
    try {
      if (change) {
        await api.put("/auth/password", {
          oldPassword: f.get("oldPassword"),
          newPassword: password,
        });
        form.reset();
        success(true);
      } else {
        const r = await api.post("/auth" + pathname, {
          email: f.get("email"),
          password,
          fullName: f.get("fullName") ?? undefined,
        });
        save(r.data);
        nav(state?.from || "/", { replace: true });
      }
    } catch (err) {
      fail((err as Error).message);
    } finally {
      busy(false);
    }
  }
  return (
    <form className="account sheet" onSubmit={submit}>
      <h1>{title}</h1>
      {reg && (
        <label>
          Họ tên
          <input
            required
            autoComplete="name"
            placeholder="Họ và tên của bạn"
            name="fullName"
            minLength={2}
            maxLength={100}
          />
        </label>
      )}
      {change ? (
        <label>
          Mật khẩu hiện tại
          <input
            required
            autoComplete="current-password"
            name="oldPassword"
            type={visible ? "text" : "password"}
          />
        </label>
      ) : (
        <label>
          Email
          <input
            placeholder="ban@example.com"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </label>
      )}
      <label>
        {change ? "Mật khẩu mới" : "Mật khẩu"}
        <input
          name="password"
          type={visible ? "text" : "password"}
          required
          autoComplete={reg || change ? "new-password" : "current-password"}
        />
      </label>
      {(reg || change) && (
        <>
          <small>Ít nhất 8 ký tự, có chữ và số.</small>
          <label>
            Xác nhận mật khẩu
            <input
              name="confirm"
              type={visible ? "text" : "password"}
              required
              autoComplete="new-password"
            />
          </label>
        </>
      )}
      <label className="reveal">
        <input
          type="checkbox"
          checked={visible}
          onChange={(e) => toggle(e.target.checked)}
        />
        Hiện mật khẩu
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {done && <p role="status">Đã đổi mật khẩu.</p>}
      <button className="btn" disabled={loading}>
        {loading ? "Đang xử lý…" : title}
      </button>
      {!change && (
        <Link
          className="text-link"
          state={state}
          to={reg ? "/login" : "/register"}
        >
          {reg ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Đăng ký"}
        </Link>
      )}
    </form>
  );
}
