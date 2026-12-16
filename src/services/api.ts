import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 10000,
});
export const TOKEN_KEY = "imeoshop-token";
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && !["/auth/login", "/auth/register"].includes(config.url || ""))
    config.headers.Authorization = "Bearer " + token;
  return config;
});
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (
      err.response?.status === 401 &&
      err.config?.headers?.Authorization &&
      err.config.headers.Authorization ===
        "Bearer " + localStorage.getItem(TOKEN_KEY)
    ) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.replace("/login");
    }
    const data = err.response?.data;
    return Promise.reject(
      new Error(
        data?.errors?.map((e: { message: string }) => e.message).join(". ") ||
          data?.message ||
          (err.response ? "Yêu cầu thất bại" : "Không kết nối được máy chủ"),
      ),
    );
  },
);
