-- ============================================================
-- L&P Auto Garage - Microsoft SQL Server Schema
-- Chạy file này trong SSMS hoặc Azure Data Studio để tạo database + toàn bộ bảng
-- ============================================================

IF DB_ID('gara_db') IS NULL
BEGIN
    CREATE DATABASE gara_db;
END
GO

USE gara_db;
GO

-- ---------- Người dùng hệ thống (đăng nhập) ----------
IF OBJECT_ID('dbo.users', 'U') IS NULL
CREATE TABLE dbo.users (
    id            INT IDENTITY(1,1) PRIMARY KEY,
    full_name     NVARCHAR(120) NOT NULL,
    username      NVARCHAR(60)  NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    email         NVARCHAR(120) NULL,
    phone         NVARCHAR(20)  NULL,
    avatar_url    NVARCHAR(255) NULL,
    role          NVARCHAR(10)  NOT NULL DEFAULT 'staff', -- 'admin' hoặc 'staff'
    created_at    DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

-- ---------- Khách hàng ----------
IF OBJECT_ID('dbo.customers', 'U') IS NULL
CREATE TABLE dbo.customers (
    id         INT IDENTITY(1,1) PRIMARY KEY,
    code       NVARCHAR(20) NOT NULL UNIQUE,      -- KH001, KH002...
    name       NVARCHAR(120) NOT NULL,
    phone      NVARCHAR(20) NOT NULL,
    address    NVARCHAR(255) NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

-- ---------- Xe của khách hàng ----------
IF OBJECT_ID('dbo.vehicles', 'U') IS NULL
CREATE TABLE dbo.vehicles (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    plate       NVARCHAR(20) NOT NULL UNIQUE,     -- 30A-12345
    customer_id INT NOT NULL,
    brand       NVARCHAR(60) NULL,
    model       NVARCHAR(60) NULL,
    year        SMALLINT NULL,
    mileage     INT NOT NULL DEFAULT 0,
    created_at  DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_vehicles_customers FOREIGN KEY (customer_id) REFERENCES dbo.customers(id) ON DELETE CASCADE
);
GO

-- ---------- Danh mục dịch vụ ----------
IF OBJECT_ID('dbo.services', 'U') IS NULL
CREATE TABLE dbo.services (
    id    INT IDENTITY(1,1) PRIMARY KEY,
    code  NVARCHAR(20) NOT NULL UNIQUE,           -- DV001...
    name  NVARCHAR(120) NOT NULL,
    price DECIMAL(12,0) NOT NULL
);
GO

-- ---------- Danh mục phụ tùng ----------
IF OBJECT_ID('dbo.parts', 'U') IS NULL
CREATE TABLE dbo.parts (
    id    INT IDENTITY(1,1) PRIMARY KEY,
    code  NVARCHAR(20) NOT NULL UNIQUE,           -- PT001...
    name  NVARCHAR(120) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    price DECIMAL(12,0) NOT NULL
);
GO

-- ---------- Phiếu sửa chữa ----------
IF OBJECT_ID('dbo.repair_orders', 'U') IS NULL
CREATE TABLE dbo.repair_orders (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    code        NVARCHAR(20) NOT NULL UNIQUE,     -- PS00046...
    customer_id INT NOT NULL,
    vehicle_id  INT NOT NULL,
    issue       NVARCHAR(255) NULL,
    status      NVARCHAR(20) NOT NULL DEFAULT 'cho_kiem_tra', -- cho_kiem_tra | dang_sua | hoan_thanh
    received_at DATE NOT NULL,
    created_at  DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_orders_customers FOREIGN KEY (customer_id) REFERENCES dbo.customers(id),
    CONSTRAINT FK_orders_vehicles FOREIGN KEY (vehicle_id) REFERENCES dbo.vehicles(id)
);
GO

-- ---------- Chi tiết dịch vụ trong 1 phiếu sửa chữa ----------
IF OBJECT_ID('dbo.repair_order_services', 'U') IS NULL
CREATE TABLE dbo.repair_order_services (
    id              INT IDENTITY(1,1) PRIMARY KEY,
    repair_order_id INT NOT NULL,
    service_id      INT NOT NULL,
    qty             INT NOT NULL DEFAULT 1,
    price           DECIMAL(12,0) NOT NULL,
    CONSTRAINT FK_ros_orders FOREIGN KEY (repair_order_id) REFERENCES dbo.repair_orders(id) ON DELETE CASCADE,
    CONSTRAINT FK_ros_services FOREIGN KEY (service_id) REFERENCES dbo.services(id)
);
GO

-- ---------- Chi tiết phụ tùng trong 1 phiếu sửa chữa ----------
IF OBJECT_ID('dbo.repair_order_parts', 'U') IS NULL
CREATE TABLE dbo.repair_order_parts (
    id              INT IDENTITY(1,1) PRIMARY KEY,
    repair_order_id INT NOT NULL,
    part_id         INT NOT NULL,
    qty             INT NOT NULL DEFAULT 1,
    price           DECIMAL(12,0) NOT NULL,
    CONSTRAINT FK_rop_orders FOREIGN KEY (repair_order_id) REFERENCES dbo.repair_orders(id) ON DELETE CASCADE,
    CONSTRAINT FK_rop_parts FOREIGN KEY (part_id) REFERENCES dbo.parts(id)
);
GO

-- ---------- Hóa đơn ----------
IF OBJECT_ID('dbo.invoices', 'U') IS NULL
CREATE TABLE dbo.invoices (
    id              INT IDENTITY(1,1) PRIMARY KEY,
    repair_order_id INT NOT NULL UNIQUE,
    discount        DECIMAL(12,0) NOT NULL DEFAULT 0,
    declared_total  DECIMAL(12,0) NOT NULL,
    is_paid         BIT NOT NULL DEFAULT 0,
    ai_checked_at   DATETIME2 NULL,
    ai_is_valid     BIT NULL,
    ai_result_json  NVARCHAR(MAX) NULL,           -- lưu kết quả trả về từ Java AI service (dạng JSON text)
    created_at      DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_invoices_orders FOREIGN KEY (repair_order_id) REFERENCES dbo.repair_orders(id)
);
GO

-- ---------- Dữ liệu mẫu tối thiểu để test nhanh ----------
IF NOT EXISTS (SELECT 1 FROM dbo.users WHERE username = 'admin')
INSERT INTO dbo.users (full_name, username, password_hash, email, phone, role)
VALUES (N'Quản trị viên', 'admin', 'REPLACE_WITH_REAL_BCRYPT_HASH', 'admin@garage.com', '0909123456', 'admin');
GO

IF NOT EXISTS (SELECT 1 FROM dbo.customers WHERE code = 'KH001')
INSERT INTO dbo.customers (code, name, phone, address) VALUES
(N'KH001', N'Nguyễn Văn A', '0909123456', N'Hà Nội'),
(N'KH002', N'Trần Thị B', '0987654321', N'Đà Nẵng');
GO
