const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth.routes");
const customerRoutes = require("./routes/customers.routes");
const vehicleRoutes = require("./routes/vehicles.routes");
const serviceRoutes = require("./routes/services.routes");
const partRoutes = require("./routes/parts.routes");
const orderRoutes = require("./routes/orders.routes");
const invoiceRoutes = require("./routes/invoices.routes");
const reportRoutes = require("./routes/reports.routes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/parts", partRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/reports", reportRoutes);

// Middleware bắt lỗi chung, đặt cuối cùng
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Đã có lỗi xảy ra ở máy chủ." });
});

module.exports = app;
