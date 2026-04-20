const express = require("express");
const router = express.Router();
const { getDashboard } = require("../controllers/AdminController");
const AuthMiddleware = require("../middleware/AuthMiddleware"); // JWT check
const AdminMiddleware = require("../middleware/AdminMiddleware"); // role check

router.get("/dashboard", AuthMiddleware, AdminMiddleware, getDashboard);

module.exports = router;