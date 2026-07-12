const { sql, getPool } = require("../config/db");

/**
 * GET /api/reports/revenue?start=YYYY-MM-DD&end=YYYY-MM-DD
 * Tổng hợp doanh thu thật từ bảng invoices + repair_orders trong khoảng ngày đã chọn.
 */
async function revenue(req, res) {
  try {
    const start = req.query.start;
    const end = req.query.end;
    if (!start || !end) {
      return res.status(400).json({ message: "Vui lòng chọn ngày bắt đầu và kết thúc." });
    }

    const pool = await getPool();
    const request = () =>
      pool.request().input("start", sql.Date, start).input("end", sql.Date, end);

    // Tổng doanh thu + số hóa đơn trong khoảng ngày (theo ngày nhận xe của phiếu sửa chữa)
    const totalsResult = await request().query(`
      SELECT
        ISNULL(SUM(i.declared_total), 0) AS totalRevenue,
        COUNT(i.id) AS invoiceCount
      FROM dbo.invoices i
      JOIN dbo.repair_orders ro ON ro.id = i.repair_order_id
      WHERE ro.received_at BETWEEN @start AND @end
    `);

    // Khách hàng mới tạo trong khoảng ngày
    const customersResult = await request().query(`
      SELECT COUNT(*) AS newCustomers
      FROM dbo.customers
      WHERE CAST(created_at AS DATE) BETWEEN @start AND @end
    `);

    // Số xe (khác nhau) đã được sửa chữa trong khoảng ngày
    const vehiclesResult = await request().query(`
      SELECT COUNT(DISTINCT vehicle_id) AS vehiclesServiced
      FROM dbo.repair_orders
      WHERE received_at BETWEEN @start AND @end
    `);

    // Doanh thu theo từng ngày, để vẽ biểu đồ cột
    const byDayResult = await request().query(`
      SELECT
        CONVERT(varchar(10), ro.received_at, 23) AS day,
        SUM(i.declared_total) AS value
      FROM dbo.invoices i
      JOIN dbo.repair_orders ro ON ro.id = i.repair_order_id
      WHERE ro.received_at BETWEEN @start AND @end
      GROUP BY CONVERT(varchar(10), ro.received_at, 23)
      ORDER BY day
    `);

    // Doanh thu theo dịch vụ (để vẽ biểu đồ tròn) - tính từ chi tiết dịch vụ trong phiếu
    const byServiceResult = await request().query(`
      SELECT s.name, SUM(ros.qty * ros.price) AS value
      FROM dbo.repair_order_services ros
      JOIN dbo.repair_orders ro ON ro.id = ros.repair_order_id
      JOIN dbo.services s ON s.id = ros.service_id
      WHERE ro.received_at BETWEEN @start AND @end
      GROUP BY s.name
      ORDER BY value DESC
    `);

    res.json({
      totalRevenue: totalsResult.recordset[0].totalRevenue,
      invoiceCount: totalsResult.recordset[0].invoiceCount,
      newCustomers: customersResult.recordset[0].newCustomers,
      vehiclesServiced: vehiclesResult.recordset[0].vehiclesServiced,
      byDay: byDayResult.recordset,
      byService: byServiceResult.recordset,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi tổng hợp báo cáo doanh thu." });
  }
}

module.exports = { revenue };
