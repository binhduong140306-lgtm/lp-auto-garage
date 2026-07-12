const { sql, getPool } = require("../config/db");

/**
 * GET /api/services?search=&page=1&limit=10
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
        SELECT * FROM dbo.services
        WHERE name LIKE @like
        ORDER BY id DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    const countResult = await pool
      .request()
      .input("like", sql.NVarChar, like)
      .query("SELECT COUNT(*) AS total FROM dbo.services WHERE name LIKE @like");

    res.json({ data: result.recordset, total: countResult.recordset[0].total, page, limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi lấy danh sách dịch vụ." });
  }
}

/**
 * POST /api/services
 * body: { name, price }
 * Mã dịch vụ tự sinh dạng DV001, DV002...
 */
async function create(req, res) {
  try {
    const { name, price } = req.body;
    if (!name || price == null) {
      return res.status(400).json({ message: "Vui lòng nhập tên dịch vụ và giá." });
    }

    const pool = await getPool();
    const maxResult = await pool.request().query("SELECT ISNULL(MAX(id), 0) AS maxId FROM dbo.services");
    const code = "DV" + String(maxResult.recordset[0].maxId + 1).padStart(3, "0");

    const insertResult = await pool
      .request()
      .input("code", sql.NVarChar, code)
      .input("name", sql.NVarChar, name)
      .input("price", sql.Decimal(12, 0), price)
      .query(`
        INSERT INTO dbo.services (code, name, price)
        OUTPUT INSERTED.id
        VALUES (@code, @name, @price)
      `);

    res.status(201).json({ id: insertResult.recordset[0].id, code, name, price });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi tạo dịch vụ." });
  }
}

async function update(req, res) {
  try {
    const { name, price } = req.body;
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .input("name", sql.NVarChar, name)
      .input("price", sql.Decimal(12, 0), price)
      .query("UPDATE dbo.services SET name = @name, price = @price WHERE id = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy dịch vụ." });
    }
    res.json({ message: "Cập nhật thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi cập nhật dịch vụ." });
  }
}

async function remove(req, res) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .query("DELETE FROM dbo.services WHERE id = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy dịch vụ." });
    }
    res.json({ message: "Xóa thành công." });
  } catch (err) {
    console.error(err);
    res.status(409).json({ message: "Không thể xóa: dịch vụ này đang được dùng trong phiếu sửa chữa." });
  }
}

module.exports = { list, create, update, remove };
