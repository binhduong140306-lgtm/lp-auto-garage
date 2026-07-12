const jwt = require("jsonwebtoken");
require("dotenv").config();

/**
 * Kiểm tra token JWT gửi kèm trong header:
 *   Authorization: Bearer <token>
 * Nếu hợp lệ -> gắn req.user = { id, username, role } rồi cho đi tiếp.
 * Nếu không hợp lệ / hết hạn -> trả lỗi 401.
 */
function verifyToken(req, res, next) {
  const header = req.headers["authorization"];
  const token = header && header.startsWith("Bearer ") ? header.split(" ")[1] : null;

  if (!token) {
    return res.status(401).json({ message: "Thiếu token xác thực." });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
    if (err) {
      return res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn." });
    }
    req.user = payload;
    next();
  });
}

// Dùng khi muốn giới hạn 1 route chỉ cho admin
function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Bạn không có quyền thực hiện thao tác này." });
  }
  next();
}

module.exports = { verifyToken, requireAdmin };
