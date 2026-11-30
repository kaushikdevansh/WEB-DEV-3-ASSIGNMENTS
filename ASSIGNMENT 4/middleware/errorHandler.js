module.exports = (err, req, res, next) => {
  if (err.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation failed",
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: `That ${Object.keys(err.keyValue).join(", ")} is already taken` });
  }
  console.error(err);
  res.status(err.statusCode || 500).json({ message: err.message || "Server error" });
};
