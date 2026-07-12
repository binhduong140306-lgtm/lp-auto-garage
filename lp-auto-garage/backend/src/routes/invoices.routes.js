const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/invoiceController");
const { verifyToken } = require("../middleware/auth");

router.use(verifyToken);

router.get("/:orderId", ctrl.getByOrder);
router.post("/:orderId", ctrl.upsert);
router.post("/:orderId/ai-check", ctrl.aiCheck);

module.exports = router;
