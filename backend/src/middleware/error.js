module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  console.error(error);
  if (error.code === "23505") return res.status(409).json({ error: "That value already exists" });
  res.status(error.status || 500).json({ error: error.message || "Internal server error" });
};

