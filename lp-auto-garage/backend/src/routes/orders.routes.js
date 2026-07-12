const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/orderController");
const { verifyToken } = require("../middleware/auth");

router.use(verifyToken);

router.get("/", ctrl.list);
router.get("/:id", ctrl.getOne);
router.post("/", ctrl.create);
router.put("/:id/status", ctrl.updateStatus);

module.exports = router;
