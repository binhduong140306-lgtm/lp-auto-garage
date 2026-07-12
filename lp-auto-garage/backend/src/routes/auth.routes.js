const express = require("express");
const router = express.Router();
const { login, me, updateMe, changePassword, uploadAvatar } = require("../controllers/authController");
const { verifyToken } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.post("/login", login);
router.get("/me", verifyToken, me);
router.put("/me", verifyToken, updateMe);
router.put("/change-password", verifyToken, changePassword);
router.post("/avatar", verifyToken, upload.single("avatar"), uploadAvatar);

module.exports = router;
