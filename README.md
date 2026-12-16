# iMeoShop · Lab 8

## Chạy trên máy
1. Bật MySQL trong XAMPP. Chỉ khi chưa có cơ sở dữ liệu imeoshop, nhập database/schema.sql rồi database/seed.sql từ server. Giữ dữ liệu đã có của Lab 6.
2. Trong mỗi repo, chạy npm ci. Nếu chưa có .env thì sao chép .env.example thành .env.
3. Phía server điền thông tin MySQL và JWT_SECRET. Tạo khóa riêng bằng lệnh Node sau rồi đặt kết quả vào .env. Không chia sẻ khóa.
   
       node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"

4. Chạy npm run dev trong từng repo. Dùng http://localhost:5173 và API http://127.0.0.1:4000/api. Nếu đổi cổng, cập nhật CLIENT_URL hoặc VITE_API_URL rồi khởi động lại.
5. Tạo admin với email mới trong terminal PowerShell ở server. Mật khẩu tối thiểu 8 ký tự có chữ và số.

       $env:ADMIN_PASSWORD = Read-Host -MaskInput
       npm run create-admin -- admin@example.test
       Remove-Item Env:ADMIN_PASSWORD

6. Đăng ký tài khoản khách ở /register, mua hàng, kiểm tra /my-orders và đối chiếu bảng orders, order_items, products. Đăng nhập admin để dùng /admin/products và /admin/orders.

## Kiểm tra thư viện
Ngày 16/12/2026, npm audit ở cả client và server báo 0 lỗ hổng đã biết. Không cần chạy audit fix. Kiểm tra lại sau khi đổi gói phụ thuộc.

Xem Ghi_chu_Lab_7.md và Ghi_chu_Lab_8.md để đối chiếu các thay đổi. Trang toy.html là bài tập riêng, chạy với npm run dev:toy ở backend và cơ sở dữ liệu toy_shop.
