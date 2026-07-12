const { sql, getPool } = require("../config/db");
require("dotenv").config();

async function getOrderWithItems(pool, orderId) {
  const orderResult = await pool
    .request()
    .input("id", sql.Int, orderId)
    .query(`
      SELECT ro.*, c.name AS customer_name, c.phone, c.address,
             v.plate, v.brand, v.model, v.year, v.mileage
      FROM dbo.repair_orders ro
      JOIN dbo.customers c ON c.id = ro.customer_id
      JOIN dbo.vehicles v ON v.id = ro.vehicle_id
      WHERE ro.id = @id
    `);
  const order = orderResult.recordset[0];
  if (!order) return null;

  const servicesResult = await pool
    .request()
    .input("id", sql.Int, orderId)
    .query(`
      SELECT s.name, ros.qty, ros.price
      FROM dbo.repair_order_services ros JOIN dbo.services s ON s.id = ros.service_id
      WHERE ros.repair_order_id = @id
    `);
  const partsResult = await pool
    .request()
    .input("id", sql.Int, orderId)
    .query(`
      SELECT p.name, rop.qty, rop.price
      FROM dbo.repair_order_parts rop JOIN dbo.parts p ON p.id = rop.part_id
      WHERE rop.repair_order_id = @id
    `);

  return { order, services: servicesResult.recordset, parts: partsResult.recordset };
}

/**
 * GET /api/invoices/:orderId
 * Nếu hóa đơn chưa tồn tại, tự tính tổng từ chi tiết phiếu (discount mặc định = 0).
 */
async function getByOrder(req, res) {
  try {
    const pool = await getPool();
    const bundle = await getOrderWithItems(pool, req.params.orderId);
    if (!bundle) return res.status(404).json({ message: "Không tìm thấy phiếu sửa chữa." });

    const svcTotal = bundle.services.reduce((s, x) => s + x.qty * x.price, 0);
    const partsTotal = bundle.parts.reduce((s, x) => s + x.qty * x.price, 0);

    const invResult = await pool
      .request()
      .input("orderId", sql.Int, req.params.orderId)
      .query("SELECT * FROM dbo.invoices WHERE repair_order_id = @orderId");
    const existing = invResult.recordset[0];

    const discount = existing ? existing.discount : 0;
    const declaredTotal = existing ? existing.declared_total : svcTotal + partsTotal - discount;

    res.json({
      order: bundle.order,
      services: bundle.services,
      parts: bundle.parts,
      svcTotal,
      partsTotal,
      discount,
      declaredTotal,
      isPaid: existing ? !!existing.is_paid : false,
      aiCheckedAt: existing ? existing.ai_checked_at : null,
      aiIsValid: existing ? existing.ai_is_valid : null,
      aiResult: existing && existing.ai_result_json ? JSON.parse(existing.ai_result_json) : null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi lấy hóa đơn." });
  }
}

/**
 * POST /api/invoices/:orderId
 * body: { discount, declaredTotal, isPaid }
 * Tạo mới hoặc cập nhật hóa đơn cho 1 phiếu sửa chữa (upsert).
 */
async function upsert(req, res) {
  try {
    const { discount = 0, declaredTotal, isPaid = false } = req.body;
    if (declaredTotal == null) {
      return res.status(400).json({ message: "Thiếu tổng tiền hóa đơn." });
    }

    const pool = await getPool();
    const existing = await pool
      .request()
      .input("orderId", sql.Int, req.params.orderId)
      .query("SELECT id FROM dbo.invoices WHERE repair_order_id = @orderId");

    if (existing.recordset[0]) {
      await pool
        .request()
        .input("orderId", sql.Int, req.params.orderId)
        .input("discount", sql.Decimal(12, 0), discount)
        .input("declaredTotal", sql.Decimal(12, 0), declaredTotal)
        .input("isPaid", sql.Bit, isPaid)
        .query(`
          UPDATE dbo.invoices
          SET discount = @discount, declared_total = @declaredTotal, is_paid = @isPaid
          WHERE repair_order_id = @orderId
        `);
    } else {
      await pool
        .request()
        .input("orderId", sql.Int, req.params.orderId)
        .input("discount", sql.Decimal(12, 0), discount)
        .input("declaredTotal", sql.Decimal(12, 0), declaredTotal)
        .input("isPaid", sql.Bit, isPaid)
        .query(`
          INSERT INTO dbo.invoices (repair_order_id, discount, declared_total, is_paid)
          VALUES (@orderId, @discount, @declaredTotal, @isPaid)
        `);
    }

    res.json({ message: "Đã lưu hóa đơn." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi lưu hóa đơn." });
  }
}

/**
 * POST /api/invoices/:orderId/ai-check
 * Gọi sang service Java (Spring Boot) để kiểm tra hóa đơn bằng AI,
 * rồi lưu lại kết quả vào bảng invoices.
 */
async function aiCheck(req, res) {
  try {
    const pool = await getPool();
    const bundle = await getOrderWithItems(pool, req.params.orderId);
    if (!bundle) return res.status(404).json({ message: "Không tìm thấy phiếu sửa chữa." });

    const invResult = await pool
      .request()
      .input("orderId", sql.Int, req.params.orderId)
      .query("SELECT * FROM dbo.invoices WHERE repair_order_id = @orderId");
    const existing = invResult.recordset[0];
    if (!existing) {
      return res.status(400).json({ message: "Hóa đơn chưa được tạo, vui lòng lưu hóa đơn trước khi kiểm tra AI." });
    }

    const payload = {
      services: bundle.services.map((s) => ({ name: s.name, qty: s.qty, price: s.price })),
      parts: bundle.parts.map((p) => ({ name: p.name, qty: p.qty, price: p.price })),
      discount: existing.discount,
      declaredTotal: existing.declared_total,
      vehicle: { mileage: bundle.order.mileage, brand: bundle.order.brand, model: bundle.order.model },
    };

    let aiResult;
    try {
      const aiRes = await fetch(process.env.AI_SERVICE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!aiRes.ok) throw new Error(`AI service trả về mã lỗi ${aiRes.status}`);
      aiResult = await aiRes.json();
    } catch (aiErr) {
      console.error("Không gọi được AI service:", aiErr.message);
      return res.status(502).json({ message: "Không thể kết nối tới service AI (Java). Kiểm tra service đã chạy chưa." });
    }

    await pool
      .request()
      .input("orderId", sql.Int, req.params.orderId)
      .input("isValid", sql.Bit, aiResult.valid)
      .input("resultJson", sql.NVarChar(sql.MAX), JSON.stringify(aiResult))
      .query(`
        UPDATE dbo.invoices
        SET ai_checked_at = SYSUTCDATETIME(), ai_is_valid = @isValid, ai_result_json = @resultJson
        WHERE repair_order_id = @orderId
      `);

    res.json(aiResult);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi kiểm tra hóa đơn bằng AI." });
  }
}

module.exports = { getByOrder, upsert, aiCheck };
