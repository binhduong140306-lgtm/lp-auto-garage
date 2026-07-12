const { sql, getPool } = require("../config/db");

/**
 * GET /api/customers?search=&page=1&limit=10
 * Tìm kiếm theo tên hoặc số điện thoại, có phân trang (dùng OFFSET...FETCH của SQL Server).
 */
async function list(req, res) {
  try {
    const search = req.query.search || "";
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const offset = (page - 1) * limit;
    const like = `%${search}%`;

    const pool = await getPool();
    const result = await pool
      .request()
      .input("like", sql.NVarChar, like)
      .input("offset", sql.Int, offset)
      .input("limit", sql.Int, limit)
      .query(`
        SELECT * FROM dbo.customers
        WHERE name LIKE @like OR phone LIKE @like
        ORDER BY id DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    const countResult = await pool
      .request()
      .input("like", sql.NVarChar, like)
      .query("SELECT COUNT(*) AS total FROM dbo.customers WHERE name LIKE @like OR phone LIKE @like");

    res.json({ data: result.recordset, total: countResult.recordset[0].total, page, limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi lấy danh sách khách hàng." });
  }
}

async function getOne(req, res) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .query("SELECT * FROM dbo.customers WHERE id = @id");
    if (!result.recordset[0]) return res.status(404).json({ message: "Không tìm thấy khách hàng." });
    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ." });
  }
}

/**
 * POST /api/customers
 * body: { name, phone, address }
 * Mã khách hàng (code) tự sinh dạng KH001, KH002...
 */
async function create(req, res) {
  try {
    const { name, phone, address } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ message: "Vui lòng nhập tên và số điện thoại." });
    }

    const pool = await getPool();
    const maxResult = await pool.request().query("SELECT ISNULL(MAX(id), 0) AS maxId FROM dbo.customers");
    const code = "KH" + String(maxResult.recordset[0].maxId + 1).padStart(3, "0");

    const insertResult = await pool
      .request()
      .input("code", sql.NVarChar, code)
      .input("name", sql.NVarChar, name)
      .input("phone", sql.NVarChar, phone)
      .input("address", sql.NVarChar, address || null)
      .query(`
        INSERT INTO dbo.customers (code, name, phone, address)
        OUTPUT INSERTED.id
        VALUES (@code, @name, @phone, @address)
      `);

    res.status(201).json({ id: insertResult.recordset[0].id, code, name, phone, address });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi tạo khách hàng." });
  }
}

async function update(req, res) {
  try {
    const { name, phone, address } = req.body;
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .input("name", sql.NVarChar, name)
      .input("phone", sql.NVarChar, phone)
      .input("address", sql.NVarChar, address)
      .query("UPDATE dbo.customers SET name = @name, phone = @phone, address = @address WHERE id = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy khách hàng." });
    }
    res.json({ message: "Cập nhật thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi cập nhật khách hàng." });
  }
}

async function remove(req, res) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .query("DELETE FROM dbo.customers WHERE id = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy khách hàng." });
    }
    res.json({ message: "Xóa thành công." });
  } catch (err) {
    console.error(err);
    // Lỗi phổ biến nhất ở đây là khách hàng đang có xe liên kết (khóa ngoại)
    res.status(409).json({ message: "Không thể xóa: khách hàng này đang có xe liên kết." });
  }
}

module.exports = { list, getOne, create, update, remove };
