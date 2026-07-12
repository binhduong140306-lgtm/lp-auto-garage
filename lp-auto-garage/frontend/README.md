# L&P Auto Garage — Frontend (đã nối API thật)

Toàn bộ dữ liệu (khách hàng, xe, dịch vụ, phụ tùng, phiếu sửa chữa, hóa đơn, tài khoản)
giờ lấy **thật** từ backend Node.js + SQL Server, không còn dữ liệu giả nữa.
Riêng biểu đồ doanh thu ở Dashboard/Thống kê vẫn dùng số liệu minh họa vì backend
chưa có API tổng hợp doanh thu (xem mục "Việc còn lại" bên dưới).

## Cấu trúc thêm mới so với bản trước

```
src/
├── api/                    ← lớp gọi API, mỗi file 1 nhóm chức năng
│   ├── client.js           ← fetch wrapper dùng chung, tự gắn JWT token
│   ├── auth.js              login / fetchMe / updateMe / changePassword
│   ├── customers.js, vehicles.js, services.js, parts.js
│   ├── orders.js            danh sách + tạo phiếu sửa chữa (có dịch vụ/phụ tùng)
│   └── invoices.js          lấy/lưu hóa đơn + gọi AI kiểm tra
└── hooks/
    └── usePagedApi.js       hook dùng chung cho các trang danh sách (search + phân trang thật)
```

## Chạy toàn bộ hệ thống (4 bước, 3 terminal)

### 1. SQL Server
Chạy `backend/sql/schema.sql` trong SSMS/Azure Data Studio (xem `backend/README.md`),
sau đó tạo mật khẩu thật cho tài khoản `admin` bằng `node scripts/hash-password.js "..."`.

### 2. Service AI (Java)
```bash
cd ai-service
mvn spring-boot:run
```

### 3. Backend (Node.js)
```bash
cd backend
npm install
cp .env.example .env   # điền thông tin SQL Server thật
npm run dev
```

### 4. Frontend (React)
```bash
cd frontend
npm install
cp .env.example .env   # chỉ cần sửa nếu backend không chạy ở localhost:4000
npm run dev
```

Mở `http://localhost:5173`, bấm "Đăng nhập" ở trang giới thiệu, đăng nhập bằng
tài khoản `admin` + mật khẩu bạn đã đặt ở bước 1.

## Luồng hoạt động thật

- **Đăng nhập**: gọi `POST /api/auth/login`, lưu JWT vào `localStorage`, tự động
  khôi phục phiên đăng nhập nếu bạn tải lại trang (gọi `GET /api/auth/me` để xác thực token).
- **Khách hàng / Xe / Dịch vụ / Phụ tùng**: thêm/xóa/tìm kiếm/phân trang đều gọi API thật,
  dữ liệu lưu trong SQL Server.
- **Tạo phiếu sửa chữa**: chọn khách hàng → xe (tự lọc theo khách hàng đã chọn) → thêm dòng
  dịch vụ/phụ tùng → gửi `POST /api/orders`. Backend tạo phiếu trong 1 transaction và
  tự trừ tồn kho phụ tùng đã dùng.
- **Hóa đơn**: bấm vào 1 dòng phiếu sửa chữa để mở hóa đơn tương ứng (tự tính tổng từ
  chi tiết phiếu), sửa giảm giá rồi "Lưu hóa đơn" (`POST /api/invoices/:orderId`).
- **AI kiểm tra hóa đơn**: gọi `POST /api/invoices/:orderId/ai-check` — backend Node.js
  gọi tiếp sang service Java để phân tích, rồi lưu kết quả vào SQL Server.
- **Tài khoản**: "Cập nhật thông tin" gọi `PUT /api/auth/me`, "Đổi mật khẩu" gọi
  `PUT /api/auth/change-password` (có kiểm tra mật khẩu hiện tại ở backend).
- **Đăng xuất**: xóa token khỏi `localStorage`, hiện màn hình xác nhận, quay lại đăng nhập.

## Việc còn lại (chưa nối API thật)

- **Thống kê - Báo cáo**: hiện vẫn dùng số liệu minh họa (`src/data/mockData.js`) vì
  backend chưa có endpoint tổng hợp doanh thu theo khoảng ngày. Cần thêm 1 endpoint dạng
  `GET /api/reports/revenue?start=...&end=...` ở backend rồi nối vào `ReportsPage.jsx`.
- **Sửa (Pencil icon)** ở các bảng danh sách hiện chưa mở form sửa — mới có Thêm/Xóa.
- **Đổi ảnh đại diện** ở trang Tài khoản chưa có chức năng tải ảnh lên thật.
