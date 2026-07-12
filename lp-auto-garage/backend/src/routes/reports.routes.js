const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/reportController");
const { verifyToken } = require("../middleware/auth");

router.use(verifyToken);

router.get("/revenue", ctrl.revenue);

module.exports = router;
