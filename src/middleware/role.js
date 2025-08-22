export function isHR(req, res, next) {
    if (req.user.role !== "hr" && req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden, HR/Admin only" });
    }
    next();
  }
  