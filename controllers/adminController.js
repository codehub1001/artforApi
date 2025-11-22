const prisma = require("../config/db");

// ================= ADMIN GET ALL USERS =================
const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        wallet: true,
      },
    });

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= GET PENDING DEPOSITS =================
const getPendingDeposits = async (req, res) => {
  try {
    const pending = await prisma.transaction.findMany({
      where: { type: "deposit", status: "pending" },
      include: {
        wallet: {
          include: { user: true },
        },
      },
    });

    res.json(pending);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= GET PENDING WITHDRAWALS =================
const getPendingWithdrawals = async (req, res) => {
  try {
    const pending = await prisma.transaction.findMany({
      where: { type: "withdraw", status: "pending" },
      include: {
        wallet: {
          include: { user: true },
        },
      },
    });

    res.json(pending);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= GET ALL TRANSACTIONS =================
const getAllTransactions = async (req, res) => {
  try {
    const tx = await prisma.transaction.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        wallet: { include: { user: true } },
      },
    });

    res.json(tx);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= APPROVE DEPOSIT =================
const approveDeposit = async (req, res) => {
  const { id } = req.params; // transaction ID

  try {
    const tx = await prisma.transaction.findUnique({
      where: { id },
      include: { wallet: true },
    });

    if (!tx) return res.status(404).json({ error: "Transaction not found" });
    if (tx.status !== "pending") return res.status(400).json({ error: "Already processed" });

    // Apply deposit to wallet balance
    await prisma.wallet.update({
      where: { id: tx.walletId },
      data: { balance: { increment: tx.amount } },
    });

    // Update transaction status
    await prisma.transaction.update({
      where: { id },
      data: { status: "completed" },
    });

    res.json({ message: "Deposit approved" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= DISAPPROVE DEPOSIT =================
const rejectDeposit = async (req, res) => {
  const { id } = req.params;

  try {
    const tx = await prisma.transaction.findUnique({ where: { id } });
    if (!tx) return res.status(404).json({ error: "Transaction not found" });

    // Reject deposit
    await prisma.transaction.update({
      where: { id },
      data: { status: "rejected" },
    });

    res.json({ message: "Deposit rejected" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= APPROVE WITHDRAWAL =================
const approveWithdrawal = async (req, res) => {
  const { id } = req.params;

  try {
    const tx = await prisma.transaction.findUnique({
      where: { id },
      include: { wallet: true },
    });

    if (!tx) return res.status(404).json({ error: "Transaction not found" });
    if (tx.status !== "pending") return res.status(400).json({ error: "Already processed" });

    // Ensure sufficient balance before approving
    if (tx.wallet.balance < tx.amount) {
      return res.status(400).json({ error: "Insufficient wallet balance" });
    }

    // Subtract balance
    await prisma.wallet.update({
      where: { id: tx.walletId },
      data: { balance: { decrement: tx.amount } },
    });

    await prisma.transaction.update({
      where: { id },
      data: { status: "completed" },
    });

    res.json({ message: "Withdrawal approved" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= REJECT WITHDRAWAL =================
const rejectWithdrawal = async (req, res) => {
  const { id } = req.params;

  try {
    const tx = await prisma.transaction.findUnique({ where: { id } });
    if (!tx) return res.status(404).json({ error: "Transaction not found" });

    await prisma.transaction.update({
      where: { id },
      data: { status: "rejected" },
    });

    res.json({ message: "Withdrawal rejected" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// get all wallet 
const getAllWallets = async (req, res) => {
  try {
    const wallets = await prisma.wallet.findMany({
      include: { user: true, transactions: true },
    });
    res.json(wallets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch wallets" });
  }
};
// UPDATE wallet balance (top-up or reduce)
const updateWalletBalance = async (req, res) => {
  const { id } = req.params; // wallet ID
  const { amount, action } = req.body; // amount: number, action: "topup" | "reduce"

  if (!amount || isNaN(amount) || !["topup", "reduce"].includes(action)) {
    return res.status(400).json({ error: "Invalid request" });
  }

  try {
    const wallet = await prisma.wallet.findUnique({ where: { id } });
    if (!wallet) return res.status(404).json({ error: "Wallet not found" });

    let newBalance = wallet.balance;
    if (action === "topup") newBalance += parseFloat(amount);
    if (action === "reduce") {
      newBalance -= parseFloat(amount);
      if (newBalance < 0) newBalance = 0;
    }

    const updatedWallet = await prisma.wallet.update({
      where: { id },
      data: { balance: newBalance },
    });

    // Optional: create a transaction record
    await prisma.transaction.create({
      data: {
        walletId: id,
        type: action === "topup" ? "deposit" : "withdrawal",
        amount: parseFloat(amount),
        status: "approved",
      },
    });

    res.json(updatedWallet);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update wallet" });
  }
};

module.exports = { getAllWallets, updateWalletBalance };

module.exports = {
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
};
