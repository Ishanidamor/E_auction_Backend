const AdminMiddleware = (req, res, next) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    next();
  } catch (err) {
    res.status(500).json({
      message: "Error in admin middleware",
      error: err,
    });
  }
};

module.exports = AdminMiddleware;