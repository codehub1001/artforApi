// controllers/userController.js
const prisma = require("../config/db");

// Fetch user profile by ID
const getUserProfile = async (req, res) => {
  try {
    const userId = req.params.id; // or from auth middleware: req.user.id

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { getUserProfile };
