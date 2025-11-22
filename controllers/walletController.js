const prisma = require("../config/db");

// ================= FETCH WALLET =================
const getWallet = async (req, res) => {
  try {
    const wallet = await prisma.wallet.findUnique({
      where: { userId: req.user.id },
      include: { transactions: true },
    });

    if (!wallet) return res.status(404).json({ error: "Wallet not found" });

    res.json(wallet);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= DEPOSIT =================
const deposit = async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0)
    return res.status(400).json({ error: "Invalid amount" });

  try {
    // Create ONLY a pending transaction
    const wallet = await prisma.wallet.findUnique({
      where: { userId: req.user.id },
    });

    if (!wallet) return res.status(404).json({ error: "Wallet not found" });

    const tx = await prisma.transaction.create({
      data: {
        walletId: wallet.id,
        type: "deposit",
        amount,
        status: "pending", // 🔥 NO BALANCE UPDATE
      },
    });

    res.json({
      message: "Deposit request submitted. Awaiting admin approval.",
      transaction: tx,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ================= WITHDRAW =================
const withdraw = async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0)
    return res.status(400).json({ error: "Invalid amount" });

  try {
    const wallet = await prisma.wallet.findUnique({
      where: { userId: req.user.id },
    });

    if (!wallet) return res.status(404).json({ error: "Wallet not found" });

    // Ensure user has enough balance before creating a pending withdrawal
    if (wallet.balance < amount)
      return res.status(400).json({ error: "Insufficient balance" });

    const tx = await prisma.transaction.create({
      data: {
        walletId: wallet.id,
        type: "withdraw",
        amount,
        status: "pending", // 🔥 DO NOT REMOVE BALANCE YET
      },
    });

    res.json({
      message: "Withdrawal request submitted. Awaiting admin approval.",
      transaction: tx,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


module.exports = { getWallet, deposit, withdraw };
