const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getPendingDeposits,
  getPendingWithdrawals,
  getAllTransactions,
  approveDeposit,
  rejectDeposit,
  approveWithdrawal,
  rejectWithdrawal,
  getAllWallets,
  updateWalletBalance,
} = require("../controllers/adminController");

const { authMiddleware, adminMiddleware } = require("../middlewares/auth");

// Apply authentication + admin check for all routes
router.use(authMiddleware, adminMiddleware);

// Fetching
router.get("/users", getAllUsers);
router.get("/deposits/pending", getPendingDeposits);
router.get("/withdrawals/pending", getPendingWithdrawals);
router.get("/transactions", getAllTransactions);
router.get("/wallets", getAllWallets);

// Actions
router.put("/deposit/approve/:id", approveDeposit);
router.put("/deposit/reject/:id", rejectDeposit);
router.put("/withdraw/approve/:id", approveWithdrawal);
router.put("/withdraw/reject/:id", rejectWithdrawal);

// Wallet top-up/reduce
router.put("/wallets/:id", updateWalletBalance);

module.exports = router;
