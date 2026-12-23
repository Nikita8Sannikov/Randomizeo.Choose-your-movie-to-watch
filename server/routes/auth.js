import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { check, validationResult } from "express-validator";
import { rateLimit } from "express-rate-limit";
import { randomUUID, randomBytes } from "node:crypto";

import User from "../models/User.js";
import finalConfig from "../config/index.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();
const jwtSecret = finalConfig.jwtSecret;

/** Shared flags for auth_token: set on login, clear on logout (no maxAge on clear). */
const authCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
};

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: "Too many attempts, try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

const createAuthSession = (res, user) => {
  const isGuest = user.isGuest;

  const maxAge = isGuest ? 90 * 24 * 60 * 60 * 1000 : 60 * 60 * 1000;

  const token = jwt.sign({ userId: user.id }, jwtSecret, {
    expiresIn: isGuest ? "90d" : "1h",
  });

  res.cookie("auth_token", token, {
    ...authCookieOptions,
    maxAge,
  });
};

// /api/auth/guest
router.post("/guest", authRateLimiter, async (req, res) => {
  try {
    const guest = await User.create({
      name: "Guest",
      email: `guest-${randomUUID()}@randomizeo.invalid`,
      password: await bcrypt.hash(randomBytes(32).toString("hex"), 12),
      isGuest: true,
    });

    createAuthSession(res, guest);

    res.status(201).json({
      _id: guest.id,
      name: guest.name,
      isGuest: true,
    });
  } catch (error) {
    console.error("Guest creation failed:", error);
    res.status(500).json({
      message: "Failed to create guest account",
    });
  }
});

// /api/auth/register
router.post(
  "/register",
  authRateLimiter,
  [
    check("email", "Invalid email").normalizeEmail().isEmail(),
    check("password", "Password must be at least 6 characters").isLength({
      min: 6,
    }),
    check("name", "Name is required").trim().notEmpty(),
    check("name", "Name must be 2–50 characters").trim().isLength({
      min: 2,
      max: 50,
    }),
    check("name").trim().escape(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          errors: errors.array(),
          message: "Invalid registration data",
        });
        return;
      }

      const { email, password, name } = req.body;

      const candidate = await User.findOne({ email }).collation({
        locale: "en",
        strength: 2,
      });

      if (candidate) {
        res.status(400).json({ message: "This user already exists" });
        return;
      }

      const hashPassword = await bcrypt.hash(password, 12);

      const user = new User({
        name,
        email,
        password: hashPassword,
      });

      await user.save();

      createAuthSession(res, user);

      res.status(200).json({
        _id: user.id,
        email: user.email,
        name: user.name,
      });

      // res.status(201).json({ message: "User created" });
    } catch (e) {
      res.status(500).json({ message: "Smth wrong, try again" });
    }
  },
);

// /api/auth/login
router.post(
  "/login",
  authRateLimiter,
  [
    check("email", "Correct email required").normalizeEmail().isEmail(),
    check("password", "Password required").exists(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          errors: errors.array(),
          message: "Invalid login data",
        });
        return;
      }
      const { email, password } = req.body;

      const user = await User.findOne({ email }).collation({
        locale: "en",
        strength: 2,
      });

      if (!user) {
        res.status(404).json({ message: "User not found" });
        return;
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        res.status(400).json({ message: "Wrong password" });
        return;
      }

      createAuthSession(res, user);

      res.status(200).json({
        _id: user.id,
        email: user.email,
        name: user.name,
      });
    } catch (e) {
      res.status(500).json({ message: "Smth wrong, try again" });
    }
  },
);

// /api/auth/logout
router.post("/logout", async (req, res) => {
  try {
    res.clearCookie("auth_token", authCookieOptions);
    res.status(200).json({ message: "Logout successful" });
  } catch (e) {
    res.status(500).json({ message: "Smth wrong, try again" });
  }
});

// /api/auth/me
router.get("/me", async (req, res) => {
  try {
    const token = req.cookies.auth_token;
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, jwtSecret);
    const userId = decoded.userId;

    /**Вместо деструктуризации ниже используем метод select который исключит поле password.
		Запрос выполняется на уровне базы данных, поэтому Mongoose даже не получает пароль из MongoDB.**/
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isGuest) {
      createAuthSession(res, user);
    }

    //Mongoose представляет схемы MongoDB. Единственные свойства, которые реализуют объекты Mongoose, это те, которые предоставляются API mongoose. Они не представляют собой реальные объекты JavaScript. Чтобы получить реальный объект JavaScript, нужно вызвать toObject()
    // const {password, ...userWithoutPassword} = user.toObject();

    res.status(200).json(user);
  } catch (e) {
    if (
      e.name === "TokenExpiredError" ||
      e.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired token",
      });
    }
  
    console.error("Error in /me:", e);
  
    res.status(500).json({
      message: "Server error",
    });
  }
});

// /api/auth/upgrade

router.post("/upgrade", authRateLimiter, authMiddleware,
  [
    check("email").normalizeEmail().isEmail(),
    check("password").isLength({ min: 6 }),
    check("name").trim().isLength({ min: 2, max: 50 }).escape(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: "Invalid data",
          errors: errors.array(),
        });
      }

      const user = await User.findById(req.userId);

      if (!user) {
        return res.status(401).json({
          message: "User not found",
        });
      }

      if (!user.isGuest) {
        return res.status(403).json({
          message: "Not a guest",
        });
      }

      const { email, password, name } = req.body;

      const existingUser = await User.findOne({ email })
        .collation({ locale: "en", strength: 2 });

      if (existingUser) {
        return res.status(409).json({
          message: "Email already taken",
        });
      }

      user.email = email;
      user.password = await bcrypt.hash(password, 12);
      user.name = name;
      user.isGuest = false;

      await user.save();

      createAuthSession(res, user);

      res.status(200).json({
        _id: user.id,
        email: user.email,
        name: user.name,
        isGuest: false,
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: "Email already taken",
        });
      }

      console.error("Guest upgrade failed:", error);

      res.status(500).json({
        message: "Server error",
      });
    }
  }
);


export default router;
