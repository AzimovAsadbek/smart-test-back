import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
  try {
    // 1. Authorization header mavjudligini tekshirish
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ message: "Token yo‘q yoki noto‘g‘ri formatda" });
    }

    // 2. Tokenni ajratib olish
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Token topilmadi" });
    }

    // 3. JWT_SECRET mavjudligini tekshirish (muhim!)
    if (!process.env.JWT_ACCESS_SECRET) {
      console.error("JWT_ACCESS_SECRET env o‘zgaruvchisi topilmadi!");
      return res
        .status(500)
        .json({ message: "Server konfiguratsiyasi xatosi" });
    }

    // 4. Tokenni tekshirish
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    // 5. req.user ga ma’lumot qo‘yish
    req.user = {
      id: decoded.id,
      isAdmin: decoded.isAdmin || false, // agar isAdmin bo‘lmasa false qo‘yish xavfsizroq
    };

    console.log(
      `Muvaffaqiyatli autentifikatsiya: User ID ${req.user.id}${
        req.user.isAdmin ? " (Admin)" : ""
      }`
    );

    next(); // Muhim: muvaffaqiyatda next() chaqirilishi shart!
  } catch (err) {
    // jwt.verify xatolari: JsonWebTokenError, TokenExpiredError va boshqalar
    let message = "Token yaroqsiz yoki muddati tugagan";

    if (err.name === "TokenExpiredError") {
      message = "Token muddati tugagan";
    } else if (err.name === "JsonWebTokenError") {
      message = "Token noto‘g‘ri tuzilgan";
    }

    console.error("AUTH ERROR:", err.name, err.message);

    return res.status(401).json({ message });
  }
};
