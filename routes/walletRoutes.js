const express = require("express");
const router = express.Router();
const { getWallet, deposit, withdraw } = require("../controllers/walletController");
const { authMiddleware } = require("../middlewares/auth");

// All routes protected
router.get("/", authMiddleware, getWallet);
router.post("/deposit", authMiddleware, deposit);
router.post("/withdraw", authMiddleware, withdraw);

module.exports = router;
