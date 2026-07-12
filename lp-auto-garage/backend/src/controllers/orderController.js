const { sql, getPool } = require("../config/db");

const STATUS_MAP = {
  cho_kiem_tra: "Chờ kiểm tra",
  dang_sua: "Đang sửa",
  hoan_thanh: "Hoàn thành",
};

/**
 * GET /api/orders?search=&status=&page=1&limit=10
 */
async function list(req, res) {
  try {
    const search = req.query.search || "";
    const status = req.query.status || "";
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const offset = (page - 1) * limit;
    const like = `%${search}%`;

    const pool = await getPool();
    const request = pool
      .request()
      .input("like", sql.NVarChar, like)
      .input("offset", sql.Int, offset)
      .input("limit", sql.Int, limit);

    let statusFilter = "";
    if (status) {
      request.input("status", sql.NVarChar, status);
      statusFilter = "AND ro.status = @status";
    }

    const result = await request.query(`
      SELECT ro.*, c.name AS customer_name, v.plate
      FROM dbo.repair_orders ro
      JOIN dbo.customers c ON c.id = ro.customer_id
      JOIN dbo.vehicles v ON v.id = ro.vehicle_id
      WHERE c.name LIKE @like ${statusFilter}
      ORDER BY ro.id DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);

    const countRequest = pool.request().input("like", sql.NVarChar, like);
    let countStatusFilter = "";
    if (status) {
      countRequest.input("status", sql.NVarChar, status);
      countStatusFilter = "AND ro.status = @status";
    }
    const countResult = await countRequest.query(`
      SELECT COUNT(*) AS total
      FROM dbo.repair_orders ro
      JOIN dbo.customers c ON c.id = ro.customer_id
      WHERE c.name LIKE @like ${countStatusFilter}
    `);

    res.json({
      data: result.recordset.map((r) => ({ ...r, status_label: STATUS_MAP[r.status] || r.status })),
      total: countResult.recordset[0].total,
      page,
      limit,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi lấy danh sách phiếu sửa chữa." });
  }
}

/**
 * GET /api/orders/:id
 * Trả về chi tiết phiếu kèm danh sách dịch vụ + phụ tùng đã chọn
 */
async function getOne(req, res) {
  try {
    const pool = await getPool();
    const orderResult = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .query(`
        SELECT ro.*, c.name AS customer_name, c.phone, c.address,
               v.plate, v.brand, v.model, v.year, v.mileage
        FROM dbo.repair_orders ro
        JOIN dbo.customers c ON c.id = ro.customer_id
        JOIN dbo.vehicles v ON v.id = ro.vehicle_id
        WHERE ro.id = @id
      `);
    const order = orderResult.recordset[0];
    if (!order) return res.status(404).json({ message: "Không tìm thấy phiếu sửa chữa." });

    const servicesResult = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .query(`
        SELECT ros.id, s.id AS service_id, s.name, ros.qty, ros.price
        FROM dbo.repair_order_services ros
        JOIN dbo.services s ON s.id = ros.service_id
        WHERE ros.repair_order_id = @id
      `);

    const partsResult = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .query(`
        SELECT rop.id, p.id AS part_id, p.name, rop.qty, rop.price
        FROM dbo.repair_order_parts rop
        JOIN dbo.parts p ON p.id = rop.part_id
        WHERE rop.repair_order_id = @id
      `);

    res.json({
      ...order,
      status_label: STATUS_MAP[order.status] || order.status,
      services: servicesResult.recordset,
      parts: partsResult.recordset,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi máy chủ." });
  }
}

/**
 * POST /api/orders
 * body: { customerId, vehicleId, issue, receivedAt, services: [{serviceId, qty}], parts: [{partId, qty}] }
 * Tạo phiếu sửa chữa + toàn bộ dòng dịch vụ/phụ tùng trong 1 transaction
 * (nếu 1 bước lỗi, toàn bộ được rollback - không để dữ liệu nửa vời).
 */
async function create(req, res) {
  const { customerId, vehicleId, issue, receivedAt, services = [], parts = [] } = req.body;
  if (!customerId || !vehicleId || !receivedAt) {
    return res.status(400).json({ message: "Vui lòng chọn khách hàng, xe và ngày nhận." });
  }

  const pool = await getPool();
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();

    const maxResult = await new sql.Request(transaction).query("SELECT ISNULL(MAX(id), 0) AS maxId FROM dbo.repair_orders");
    const code = "PS" + String(maxResult.recordset[0].maxId + 1).padStart(5, "0");

    const orderResult = await new sql.Request(transaction)
      .input("code", sql.NVarChar, code)
      .input("customerId", sql.Int, customerId)
      .input("vehicleId", sql.Int, vehicleId)
      .input("issue", sql.NVarChar, issue || null)
      .input("receivedAt", sql.Date, receivedAt)
      .query(`
        INSERT INTO dbo.repair_orders (code, customer_id, vehicle_id, issue, status, received_at)
        OUTPUT INSERTED.id
        VALUES (@code, @customerId, @vehicleId, @issue, 'cho_kiem_tra', @receivedAt)
      `);
    const orderId = orderResult.recordset[0].id;

    for (const s of services) {
      const svc = await new sql.Request(transaction)
        .input("id", sql.Int, s.serviceId)
        .query("SELECT price FROM dbo.services WHERE id = @id");
      if (!svc.recordset[0]) throw new Error(`Không tìm thấy dịch vụ id=${s.serviceId}`);
      await new sql.Request(transaction)
        .input("orderId", sql.Int, orderId)
        .input("serviceId", sql.Int, s.serviceId)
        .input("qty", sql.Int, s.qty || 1)
        .input("price", sql.Decimal(12, 0), svc.recordset[0].price)
        .query(`
          INSERT INTO dbo.repair_order_services (repair_order_id, service_id, qty, price)
          VALUES (@orderId, @serviceId, @qty, @price)
        `);
    }

    for (const p of parts) {
      const part = await new sql.Request(transaction)
        .input("id", sql.Int, p.partId)
        .query("SELECT price, stock FROM dbo.parts WHERE id = @id");
      if (!part.recordset[0]) throw new Error(`Không tìm thấy phụ tùng id=${p.partId}`);
      const qty = p.qty || 1;
      if (part.recordset[0].stock < qty) {
        throw new Error(`Phụ tùng id=${p.partId} không đủ tồn kho.`);
      }
      await new sql.Request(transaction)
        .input("orderId", sql.Int, orderId)
        .input("partId", sql.Int, p.partId)
        .input("qty", sql.Int, qty)
        .input("price", sql.Decimal(12, 0), part.recordset[0].price)
        .query(`
          INSERT INTO dbo.repair_order_parts (repair_order_id, part_id, qty, price)
          VALUES (@orderId, @partId, @qty, @price)
        `);
      // Trừ tồn kho phụ tùng đã dùng
      await new sql.Request(transaction)
        .input("id", sql.Int, p.partId)
        .input("qty", sql.Int, qty)
        .query("UPDATE dbo.parts SET stock = stock - @qty WHERE id = @id");
    }

    await transaction.commit();
    res.status(201).json({ id: orderId, code });
  } catch (err) {
    console.error(err);
    try { await transaction.rollback(); } catch (_) {}
    res.status(500).json({ message: err.message || "Lỗi khi tạo phiếu sửa chữa." });
  }
}

/**
 * PUT /api/orders/:id/status
 * body: { status: 'cho_kiem_tra' | 'dang_sua' | 'hoan_thanh' }
 */
async function updateStatus(req, res) {
  try {
    const { status } = req.body;
    if (!STATUS_MAP[status]) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ." });
    }
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id", sql.Int, req.params.id)
      .input("status", sql.NVarChar, status)
      .query("UPDATE dbo.repair_orders SET status = @status WHERE id = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ message: "Không tìm thấy phiếu sửa chữa." });
    }
    res.json({ message: "Cập nhật trạng thái thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi cập nhật trạng thái." });
  }
}

module.exports = { list, getOne, create, updateStatus, STATUS_MAP };
