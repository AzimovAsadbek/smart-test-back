import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

import {
  generateAccessToken,
  generateRefreshToken,
} from "../services/token.js";
import { env } from "../config/env.js";

/**
 * REGISTER
 */

// REGISTER
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Barcha maydonlar majburiy" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Email noto‘g‘ri formatda" });
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message: "Parol kamida 6 ta, harf va raqam bo‘lishi kerak",
      });
    }

    const exists = await pool.query("SELECT id FROM users WHERE email = $1", [
      email,
    ]);

    if (exists.rows.length > 0) {
      return res.status(400).json({ message: "Email allaqachon mavjud" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, is_admin`,
      [name, email, hashedPassword]
    );

    const user = result.rows[0];

    const accessToken = generateAccessToken({
      id: user.id,
      isAdmin: user.is_admin,
    });

    const refreshToken = generateRefreshToken({
      id: user.id,
      isAdmin: user.is_admin,
    });

    // refresh token DB’da saqlanadi
    await pool.query("UPDATE users SET refresh_token = $1 WHERE id = $2", [
      refreshToken,
      user.id,
    ]);

    res.status(201).json({
      message: "Ro‘yxatdan o‘tildi",
      accessToken,
      refreshToken,
      user,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server xatosi" });
  }
};

// LOGIN
/**
 * LOGIN
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email va parol majburiy" });
    }

    const { rows } = await pool.query(
      "SELECT id, name, email, password, is_admin FROM users WHERE email = $1",
      [email]
    );

    if (rows.length === 0) {
      return res.status(400).json({ message: "Email yoki parol noto‘g‘ri" });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Email yoki parol noto‘g‘ri" });
    }

    const accessToken = generateAccessToken({
      id: user.id,
      isAdmin: user.is_admin,
    });

    const refreshToken = generateRefreshToken({
      id: user.id,
      isAdmin: user.is_admin,
    });

    await pool.query("UPDATE users SET refresh_token = $1 WHERE id = $2", [
      refreshToken,
      user.id,
    ]);
    res
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: false, // prod da true
        sameSite: "lax",
        maxAge: parseInt(env.REFRESH_TOKEN_EXPIRE) * 24 * 60 * 60 * 1000,
      })
      .json({
        accessToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          isAdmin: user.is_admin,
        },
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server xatosi" });
  }
};
export const refresh = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ message: "No refresh token" });
    }

    const { rows } = await pool.query(
      "SELECT id, is_admin FROM users WHERE refresh_token = $1",
      [refreshToken]
    );

    if (rows.length === 0) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const user = rows[0];

    const newAccessToken = generateAccessToken({
      id: user.id,
      isAdmin: user.is_admin,
    });

    res.json({
      accessToken: newAccessToken,
    });
  } catch (err) {
    console.error(err);
    res.status(403).json({ message: "Refresh failed" });
  }
};

export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      await pool.query(
        "UPDATE users SET refresh_token = NULL WHERE refresh_token = $1",
        [refreshToken]
      );
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: false, // prod: true
      sameSite: "lax",
      path: "/", // ✅ MUHIM
    });

    res.status(200).json({ message: "Logged out" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Logout error" });
  }
};

// ME
export const me = async (req, res) => {
  const { rows } = await pool.query(
    "SELECT id, name, email, is_admin FROM users WHERE id = $1",
    [req.user.id]
  );

  res.json(rows[0]);
};
