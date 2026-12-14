
import express from "express";
import bcrypt from "bcrypt";
import prisma from "../prisma.js";
import { generateToken } from "../utils/jwt.js";

const router = express.Router();

// ==========================================
// POST /api/auth/register
// ==========================================

router.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;

    // 1. Check required fields
    if (!firstName || !lastName || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Please provide all required fields."
      });
      return;
    }

    // 2. Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "This email is already registered."
      });
      return;
    }

    // 3. Hash the password
    const passwordHash = await bcrypt.hash(password, 12);

    // 4. Create the user
    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        phone: phone || null,
        passwordHash
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        language: true
      }
    });

    // 5. Return the created user
    res.status(201).json({
      success: true,
      message: "Account created successfully!",
      data: user
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Something went wrong."
    });
  }
});


// ==========================================
// POST /api/auth/login
// ==========================================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check required fields
    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Please provide your email and password."
      });
      return;
    }

    // 2. Find the user by email
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
      return;
    }

    // 3. Compare entered password with stored hash
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordCorrect) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
      return;
    }

    // 4. Generate JWT
    const token = generateToken(user.id);

    // 5. Store JWT in an HttpOnly cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000
    });

    // 6. Return authenticated user information
    res.status(200).json({
      success: true,
      message: "Login successful!",
      data: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        language: user.language
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Something went wrong."
    });
  }
});


// ==========================================
// EXPORT ROUTER
// ==========================================

export default router;

// ==========================================
// POST /api/auth/logout
// ==========================================

router.post("/logout", (req, res) => {

  // Clear authentication cookie
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax"
  });

  res.status(200).json({
    success: true,
    message: "Logout successful!"
  });
});
