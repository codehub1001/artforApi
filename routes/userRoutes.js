// routes/userRoutes.js
const express = require("express");
const { getUserProfile } = require("../controllers/userController");

const router = express.Router();

// GET /api/users/:id/profile
router.get("/:id/profile", getUserProfile);

module.exports = router;
