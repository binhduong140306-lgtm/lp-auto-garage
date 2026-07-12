const sql = require("mssql");
require("dotenv").config();

// Cấu hình kết nối Microsoft SQL Server
const config = {
  server: process.env.DB_SERVER,
  port: Number(process.env.DB_PORT) || 1433,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  options: {
    encrypt: process.env.DB_ENCRYPT === "true",
    trustServerCertificate: process.env.DB_TRUST_CERT !== "false",
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

// Pool dùng lại cho toàn bộ app: gọi getPool() lấy pool đã kết nối (kết nối 1 lần, tái sử dụng)
let poolPromise = null;
function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(config)
      .connect()
      .then((pool) => {
        console.log("Đã kết nối SQL Server thành công.");
        return pool;
      })
      .catch((err) => {
        poolPromise = null;
        console.error("Lỗi kết nối SQL Server:", err.message);
        throw err;
      });
  }
  return poolPromise;
}

module.exports = { sql, getPool };
