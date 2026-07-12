const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { sql, getPool } = require("../config/db");
require("dotenv").config();

/**
 * POST /api/auth/login
 * body: { username, password }
 * Trả về: { token, user }
 */
async function login(req, res) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Vui lòng nhập tên đăng nhập và mật khẩu." });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input("username", sql.NVarChar, username)
      .query("SELECT * FROM dbo.users WHERE username = @username");

    const user = result.recordset[0];
    if (!user) {
      return res.status(401).json({ message: "Tên đăng nhập hoặc mật khẩu không đúng." });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: "Tên đăng nhập hoặc mật khẩu không đúng." });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ, vui lòng thử lại sau." });
  }
}

/**
 * GET /api/auth/me
 * Yêu cầu đã verifyToken -> trả về thông tin user hiện tại
 */
async function me(req, res) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.user.id)
      .query("SELECT id, full_name, username, email, phone, avatar_url, role FROM dbo.users WHERE id = @id");
    res.json(result.recordset[0] || null);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ." });
  }
}

/**
 * PUT /api/auth/me
 * body: { fullName, email, phone }
 * Cập nhật thông tin tài khoản đang đăng nhập
 */
async function updateMe(req, res) {
  try {
    const { fullName, email, phone } = req.body;
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.user.id)
      .input("fullName", sql.NVarChar, fullName)
      .input("email", sql.NVarChar, email)
      .input("phone", sql.NVarChar, phone)
      .query(`
        UPDATE dbo.users
        SET full_name = @fullName, email = @email, phone = @phone
        WHERE id = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy tài khoản." });
    }
    res.json({ message: "Cập nhật thông tin thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi cập nhật thông tin." });
  }
}

/**
 * PUT /api/auth/change-password
 * body: { currentPassword, newPassword }
 */
async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Mật khẩu mới cần tối thiểu 6 ký tự." });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.user.id)
      .query("SELECT password_hash FROM dbo.users WHERE id = @id");
    const user = result.recordset[0];
    if (!user) return res.status(404).json({ message: "Không tìm thấy tài khoản." });

    const match = await bcrypt.compare(currentPassword, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: "Mật khẩu hiện tại không đúng." });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await pool
      .request()
      .input("id", sql.Int, req.user.id)
      .input("hash", sql.NVarChar, newHash)
      .query("UPDATE dbo.users SET password_hash = @hash WHERE id = @id");

    res.json({ message: "Đổi mật khẩu thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi đổi mật khẩu." });
  }
}

/**
 * POST /api/auth/avatar
 * multipart/form-data, field name "avatar"
 * Yêu cầu middleware upload.single('avatar') chạy trước để có req.file
 */
async function uploadAvatar(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Vui lòng chọn 1 ảnh để tải lên." });
    }
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    const pool = await getPool();
    await pool
      .request()
      .input("id", sql.Int, req.user.id)
      .input("avatarUrl", sql.NVarChar, avatarUrl)
      .query("UPDATE dbo.users SET avatar_url = @avatarUrl WHERE id = @id");

    res.json({ avatarUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi tải ảnh lên." });
  }
}

module.exports = { login, me, updateMe, changePassword, uploadAvatar };
