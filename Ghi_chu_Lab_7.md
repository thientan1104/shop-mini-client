# Lab 7 · iMeoShop
Chép .env.example thành .env nếu chưa có cấu hình. Dùng npm ci và npm run dev trong cả hai thư mục. Mở http://localhost:5173, API tại http://127.0.0.1:4000/api. Nếu đổi cổng Vite, đổi CLIENT_URL tương ứng.
- Backend dùng CLIENT_URL cho CORS, kiểm tra inStock trước khi lọc và đếm trong SQL.
- HomePage đọc bộ lọc từ URL, chờ 400 ms rồi lấy 8 sản phẩm mỗi trang qua Axios. Trang chi tiết truy vấn thêm 4 sản phẩm cùng danh mục và loại sản phẩm đang xem.
- /checkout kiểm tra họ tên, điện thoại, địa chỉ. Server tính giá và trừ kho trong transaction. Khi thành công, ứng dụng xóa giỏ và tải lại đơn từ /orders/:id.
- Kiểm thử trên bản dữ liệu riêng từ database/schema.sql và seed.sql. Hai iPhone 18 Pro và một iPhone Air có tổng 112.997.000 đồng. Tồn kho lần lượt giảm từ 8 xuống 6 và 5 xuống 4.
## Bài tập dự án riêng
Khởi tạo toy_shop với final-project/schema.sql và seed.sql một lần trên CSDL mới. Chạy npm run dev:toy ở server và npm run dev ở client. Mở http://localhost:5173/toy.html để đăng ký, tìm đồ chơi và thử giỏ hàng, giao hàng COD. Phiên đăng nhập và API của trang này tách riêng khỏi iMeoShop.
