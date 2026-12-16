import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 10000,
});
api.interceptors.response.use(
  (r) => r,
  (err) => {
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
