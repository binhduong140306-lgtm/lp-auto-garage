# L&P Auto Garage

Hệ thống quản lý gara sửa xe có AI kiểm tra hóa đơn.

- **frontend/** — React (Vite) + Tailwind, đã tách theo component/page
- **backend/** — Node.js + Express + Microsoft SQL Server (REST API)
- **ai-service/** — Java + Spring Boot, service AI kiểm tra hóa đơn

## Chạy thử toàn bộ hệ thống

Xem hướng dẫn chi tiết trong README của từng thư mục con:
`frontend/README.md`, `backend/README.md`, `ai-service/README.md`.

Tóm tắt thứ tự chạy (4 bước, 3 terminal):

```bash
# 1. Tạo database: chạy backend/sql/schema.sql trong SSMS, rồi đặt mật khẩu admin
#    (xem backend/README.md mục 4)

# 2. Service AI
cd ai-service && mvn spring-boot:run

# 3. Backend
cd backend && npm install && cp .env.example .env && npm run dev

# 4. Frontend
cd frontend && npm install && npm run dev
```

Mở `http://localhost:5173`.

## Đưa dự án lên GitHub

Mình không có quyền truy cập tài khoản GitHub của bạn nên không thể tự đẩy code lên được.
Bạn làm theo các bước sau (chạy trong thư mục gốc `lp-auto-garage/` này, sau khi giải nén):

```bash
# 1. Khởi tạo git (chỉ cần làm 1 lần)
git init
git add .
git commit -m "Initial commit: L&P Auto Garage full-stack"

# 2. Tạo repo trống trên GitHub (qua trình duyệt: github.com/new),
#    KHÔNG tick "Add a README" để tránh xung đột, rồi copy URL repo vừa tạo.

# 3. Gắn remote và đẩy code lên
git remote add origin https://github.com/<ten-user-cua-ban>/<ten-repo>.git
git branch -M main
git push -u origin main
```

Mỗi thư mục con (`frontend/`, `backend/`, `ai-service/`) đã có sẵn file `.gitignore`
riêng để không đẩy nhầm `node_modules/`, `.env`, hay file build lên GitHub.

## Trạng thái các chức năng

| Chức năng | Trạng thái |
|---|---|
| Đăng nhập (JWT), khôi phục phiên | Nối API thật |
| Khách hàng / Xe / Dịch vụ / Phụ tùng (thêm, sửa, xóa, tìm kiếm, phân trang) | Nối API thật |
| Tạo phiếu sửa chữa (transaction, tự trừ tồn kho) | Nối API thật |
| Xem/lưu hóa đơn | Nối API thật |
| AI kiểm tra hóa đơn (Node → Java) | Nối API thật |
| Thống kê - Báo cáo doanh thu theo ngày | Nối API thật |
| Tài khoản: đổi mật khẩu, cập nhật thông tin, đổi ảnh đại diện | Nối API thật |
| Nút Sửa (bút chì) ở các bảng danh sách | Đã có |
| Chế độ sáng/tối, giao diện đen-xám-trắng | Đã có |

## Giới hạn hiện tại (thành thật với bạn)

- Code đã được kiểm tra kỹ về **cú pháp và đối chiếu API** (mọi endpoint frontend gọi
  đều khớp chính xác với route + tên trường dữ liệu ở backend), nhưng môi trường soạn thảo
  này **không có SQL Server / Java / Node.js thật để tự chạy kiểm thử end-to-end**.
  Nhiều khả năng chạy đúng, nhưng nếu gặp lỗi nhỏ khi chạy thật (ví dụ do phiên bản
  SQL Server, cấu hình mạng, port bị chiếm...), hãy gửi lại thông báo lỗi để mình sửa tiếp.
- Trang "Tạo phiếu sửa chữa" chưa cập nhật lại trạng thái phiếu (đang sửa/hoàn thành)
  từ giao diện — hiện phải gọi thẳng API `PUT /api/orders/:id/status`.
