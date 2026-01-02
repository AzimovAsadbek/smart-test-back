export const adminMiddleware = (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({
      message: "Ruxsat yo‘q (admin emas)",
    });
  }
  next();
};
