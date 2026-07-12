# L&P Auto Garage — Backend (Node.js + Express + Microsoft SQL Server)

Backend giai đoạn 1: xác thực (JWT) + module **Khách hàng** + module **Xe**,
kết nối tới **Microsoft SQL Server** (không còn dùng MySQL).
Các module còn lại (Dịch vụ, Phụ tùng, Phiếu sửa chữa, Hóa đơn, AI kiểm tra)
sẽ được bổ sung ở các bước tiếp theo, dùng chung schema đã tạo sẵn trong `sql/schema.sql`.

## 1. Yêu cầu

- Đã cài **SQL Server** (bản Developer/Express đều được) hoặc dùng **Azure SQL**.
- Đã cài **SQL Server Management Studio (SSMS)** hoặc **Azure Data Studio** để chạy file `.sql`.
- Node.js 18+.
  (bắt buộc từ bản 18 trở lên vì backend dùng `fetch` có sẵn của Node để gọi sang service Java)

## 2. Cài đặt

```bash
cd backend
npm install
cp .env.example .env
```

Mở file `.env`, điền thông tin SQL Server thật của bạn:

```
DB_SERVER=localhost        # hoặc tên instance, ví dụ: localhost\SQLEXPRESS
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=matkhau_that_cua_ban
DB_NAME=gara_db
DB_ENCRYPT=false            # true nếu dùng Azure SQL
DB_TRUST_CERT=true          # true nếu SQL Server cài local, dùng chứng chỉ tự ký
```

> Nếu SQL Server cài theo kiểu Named Instance (ví dụ SQL Server Express mặc định),
> `DB_SERVER` thường là `localhost\SQLEXPRESS` — nhớ bật **TCP/IP** trong
> SQL Server Configuration Manager và bật **SQL Server Authentication** (không chỉ Windows Authentication).

## 3. Tạo database

Mở SSMS / Azure Data Studio, kết nối vào SQL Server, mở file `sql/schema.sql` và **Execute**.
Script tự kiểm tra `IF OBJECT_ID(...) IS NULL` nên chạy lại nhiều lần vẫn an toàn, không lỗi trùng bảng.

## 4. Tạo mật khẩu cho tài khoản admin

Schema mặc định chèn user `admin` nhưng với mật khẩu giả (chưa dùng được).

```bash
node scripts/hash-password.js "matkhau_ban_muon_dat"
```

Script in ra câu lệnh `UPDATE dbo.users SET password_hash = '...' WHERE username = 'admin';`
— copy và chạy câu đó trong SSMS để đặt mật khẩu thật.

## 5. Chạy server

```bash
npm run dev      # có auto-reload khi sửa code (cần nodemon)
# hoặc
npm start
```

Server chạy tại `http://localhost:4000`. Nếu kết nối SQL Server thành công, terminal sẽ in:
`Đã kết nối SQL Server thành công.`

## 6. Các API đã có

| Method | Endpoint                  | Mô tả                                       | Cần token? |
|--------|---------------------------|-----------------------------------------------|-----------|
| POST   | /api/auth/login           | Đăng nhập, trả về JWT                         | Không     |
| GET    | /api/auth/me               | Lấy thông tin user đang đăng nhập             | Có        |
| GET    | /api/customers              | Danh sách khách hàng (search, phân trang)     | Có        |
| GET    | /api/customers/:id          | Chi tiết 1 khách hàng                         | Có        |
| POST   | /api/customers              | Thêm khách hàng                                | Có        |
| PUT    | /api/customers/:id          | Cập nhật khách hàng                            | Có        |
| DELETE | /api/customers/:id          | Xóa khách hàng                                 | Có        |
| GET    | /api/vehicles                | Danh sách xe (search theo biển số, phân trang) | Có        |
| GET    | /api/vehicles/:id             | Chi tiết 1 xe (kèm tên/SĐT chủ xe)             | Có        |
| POST   | /api/vehicles                | Thêm xe                                        | Có        |
| PUT    | /api/vehicles/:id             | Cập nhật xe                                    | Có        |
| DELETE | /api/vehicles/:id             | Xóa xe                                         | Có        |
| GET    | /api/services                | Danh sách dịch vụ (search, phân trang)         | Có        |
| POST   | /api/services                | Thêm dịch vụ                                    | Có        |
| PUT    | /api/services/:id             | Cập nhật dịch vụ                                | Có        |
| DELETE | /api/services/:id             | Xóa dịch vụ                                     | Có        |
| GET    | /api/parts                   | Danh sách phụ tùng (search, phân trang)         | Có        |
| POST   | /api/parts                   | Thêm phụ tùng                                   | Có        |
| PUT    | /api/parts/:id                | Cập nhật phụ tùng (kể cả tồn kho)               | Có        |
| DELETE | /api/parts/:id                | Xóa phụ tùng                                    | Có        |
| GET    | /api/orders                  | Danh sách phiếu sửa chữa (search, lọc trạng thái, phân trang) | Có |
| GET    | /api/orders/:id                | Chi tiết phiếu (kèm dịch vụ + phụ tùng đã chọn) | Có        |
| POST   | /api/orders                  | Tạo phiếu sửa chữa mới kèm dịch vụ/phụ tùng (transaction, tự trừ tồn kho) | Có |
| PUT    | /api/orders/:id/status         | Cập nhật trạng thái phiếu                       | Có        |
| GET    | /api/invoices/:orderId         | Lấy hóa đơn của 1 phiếu (tự tính nếu chưa lưu)  | Có        |
| POST   | /api/invoices/:orderId         | Lưu/cập nhật hóa đơn (giảm giá, tổng tiền, đã thanh toán) | Có |
| POST   | /api/invoices/:orderId/ai-check | Gọi sang service Java để AI kiểm tra hóa đơn, lưu kết quả | Có |

Với route "Cần token", gửi header:

```
Authorization: Bearer <token nhận được từ /api/auth/login>
```

## 7. Test nhanh bằng curl

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"matkhau_ban_muon_dat"}'

curl http://localhost:4000/api/customers \
  -H "Authorization: Bearer TOKEN"
```

## 8. Kết nối với frontend

Trong dự án `frontend/`, dữ liệu hiện đang là mock trong `src/data/mockData.js`.
Để nối với backend thật, thay các `useState(initial...)` trong `src/App.jsx` bằng
`useEffect` gọi `fetch("http://localhost:4000/api/customers", { headers: { Authorization: \`Bearer ${token}\` } })`.

## 9. Những điểm khác biệt chính so với bản MySQL trước đó

- Driver: `mysql2` → **`mssql`**
- Placeholder tham số: `?` → **`@tenBienNamedParam`** kèm `request.input(...)`
- Phân trang: `LIMIT ... OFFSET ...` → **`OFFSET ... ROWS FETCH NEXT ... ROWS ONLY`**
- Auto-increment: `AUTO_INCREMENT` → **`IDENTITY(1,1)`**
- Thời gian mặc định: `CURRENT_TIMESTAMP` → **`SYSUTCDATETIME()`**
- Kiểu chuỗi Unicode: dùng **`NVARCHAR`** (không phải `VARCHAR`) để lưu tiếng Việt có dấu đúng chuẩn

## 10. Service Java (AI kiểm tra hóa đơn)

Endpoint `POST /api/invoices/:orderId/ai-check` cần service Java đang chạy tại
`AI_SERVICE_URL` (mặc định `http://localhost:8080/api/ai/check-invoice`, xem thư mục `ai-service/`
cùng cấp với `backend/`). Chạy service đó trước bằng `cd ai-service && mvn spring-boot:run`,
sau đó mới gọi thử endpoint này.

## 11. Việc còn lại

Tất cả module chính (Khách hàng, Xe, Dịch vụ, Phụ tùng, Phiếu sửa chữa, Hóa đơn, AI kiểm tra)
đã có API hoạt động. Các bước tiếp theo nếu bạn muốn mở rộng thêm:
- Trang "Tạo phiếu sửa chữa" trên frontend hiện chỉ là nút tĩnh — nối với `POST /api/orders`
- Trang Tài khoản (đổi mật khẩu/cập nhật) hiện chỉ lưu state cục bộ — nối với `PUT /api/auth/me`
  (cần viết thêm endpoint này, hiện backend mới có `GET /api/auth/me`)
- Phân quyền chi tiết hơn giữa `admin` và `staff` (hiện `requireAdmin` middleware đã có sẵn nhưng
  chưa được áp dụng cho route nào)
