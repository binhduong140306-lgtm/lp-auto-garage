const { sql, getPool } = require("../config/db");

/**
 * GET /api/vehicles?search=&page=1&limit=10
 * search áp dụng trên biển số (plate)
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
        SELECT v.*, c.name AS owner_name
        FROM dbo.vehicles v
        JOIN dbo.customers c ON c.id = v.customer_id
        WHERE v.plate LIKE @like
        ORDER BY v.id DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    const countResult = await pool
      .request()
      .input("like", sql.NVarChar, like)
      .query("SELECT COUNT(*) AS total FROM dbo.vehicles WHERE plate LIKE @like");

    res.json({ data: result.recordset, total: countResult.recordset[0].total, page, limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi lấy danh sách xe." });
  }
}

async function getOne(req, res) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .query(`
        SELECT v.*, c.name AS owner_name, c.phone AS owner_phone
        FROM dbo.vehicles v JOIN dbo.customers c ON c.id = v.customer_id
        WHERE v.id = @id
      `);
    if (!result.recordset[0]) return res.status(404).json({ message: "Không tìm thấy xe." });
    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ." });
  }
}

/**
 * POST /api/vehicles
 * body: { plate, customerId, brand, model, year, mileage }
 */
async function create(req, res) {
  try {
    const { plate, customerId, brand, model, year, mileage } = req.body;
    if (!plate || !customerId) {
      return res.status(400).json({ message: "Vui lòng nhập biển số và chọn khách hàng." });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input("plate", sql.NVarChar, plate)
      .input("customerId", sql.Int, customerId)
      .input("brand", sql.NVarChar, brand || null)
      .input("model", sql.NVarChar, model || null)
      .input("year", sql.SmallInt, year || null)
      .input("mileage", sql.Int, mileage || 0)
      .query(`
        INSERT INTO dbo.vehicles (plate, customer_id, brand, model, year, mileage)
        OUTPUT INSERTED.id
        VALUES (@plate, @customerId, @brand, @model, @year, @mileage)
      `);

    res.status(201).json({ id: result.recordset[0].id, plate, customerId, brand, model, year, mileage });
  } catch (err) {
    console.error(err);
    if (err.number === 2627 || err.number === 2601) {
      // Vi phạm UNIQUE constraint trong SQL Server
      return res.status(409).json({ message: "Biển số này đã tồn tại trong hệ thống." });
    }
    res.status(500).json({ message: "Lỗi khi tạo xe." });
  }
}

async function update(req, res) {
  try {
    const { brand, model, year, mileage } = req.body;
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .input("brand", sql.NVarChar, brand)
      .input("model", sql.NVarChar, model)
      .input("year", sql.SmallInt, year)
      .input("mileage", sql.Int, mileage)
      .query("UPDATE dbo.vehicles SET brand = @brand, model = @model, year = @year, mileage = @mileage WHERE id = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy xe." });
    }
    res.json({ message: "Cập nhật thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi cập nhật xe." });
  }
}

async function remove(req, res) {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .query("DELETE FROM dbo.vehicles WHERE id = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy xe." });
    }
    res.json({ message: "Xóa thành công." });
  } catch (err) {
    console.error(err);
    res.status(409).json({ message: "Không thể xóa: xe này đang có phiếu sửa chữa liên kết." });
  }
}

module.exports = { list, getOne, create, update, remove };
