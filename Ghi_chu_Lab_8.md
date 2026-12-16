# Lab 8 · iMeoShop

- AuthProvider gọi /auth/me sau F5. ProtectedRoute giữ đường dẫn để đăng nhập xong quay về thanh toán. Axios gắn Bearer và xóa phiên khi API được bảo vệ trả 401.
- /register, /login, /password dùng chung AccountPage.
- /my-orders chỉ tải đơn của tài khoản hiện tại.
- /admin/products thêm, sửa và xóa sản phẩm. /admin/orders cập nhật trạng thái.
