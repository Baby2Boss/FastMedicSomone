
import express from "express";
import prisma from "../prisma.js";
import { sendEmail } from "../services/email.service.js";
import bcrypt from "bcrypt";
import crypto from "crypto";

const router = express.Router();

const TOKEN_EXPIRATION_MINUTES = 15;

// =====================================================
// REQUEST PASSWORD RESET
// POST /api/password-reset/request
// PUBLIC
// =====================================================

router.post("/request", async (req, res) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      res.status(400).json({
        success: false,
        message: "A valid email address is required."
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() }
    });

    if (user) {
      // Generate a secure random token
      const resetToken = crypto.randomBytes(32).toString("hex");

      // Store only the token hash
      const tokenHash = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

      const expiresAt = new Date(
        Date.now() + TOKEN_EXPIRATION_MINUTES * 60 * 1000
      );

      // Invalidate previous unused tokens
      await prisma.passwordResetToken.updateMany({
        where: {
          userId: user.id,
          usedAt: null
        },
        data: {
          usedAt: new Date()
        }
      });

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt
        }
      });

      const frontendUrl =
        process.env.FRONTEND_URL || "http://localhost:5173";

      const resetLink =
        `${frontendUrl}/reset-password?token=${resetToken}`;

      await sendEmail({
        to: user.email,
        subject: "FastMedicSomone - Password Reset",
        html: `
          <h2>Password Reset</h2>
          <p>Hello ${user.firstName},</p>
          <p>We received a request to reset your password.</p>
          <p>
            <a href="${resetLink}">
              Reset My Password
            </a>
          </p>
          <p>This link expires in 15 minutes.</p>
          <p>If you did not request this, ignore this email.</p>
        `
      });
    }

    res.status(200).json({
      success: true,
      message:
        "If an account exists with that email, a password reset link has been sent."
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to process password reset request."
    });
  }
});

// =====================================================
// RESET PASSWORD
// POST /api/password-reset/reset
// PUBLIC
// =====================================================

router.post("/reset", async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (
      typeof token !== "string" ||
      typeof newPassword !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Token and new password are required."
      });
      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
      return;
    }

    // Hash the submitted token
    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash }
    });

    if (
      !resetRecord ||
      resetRecord.usedAt ||
      resetRecord.expiresAt <= new Date()
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired password reset link."
      });
      return;
    }

    // Hash the new password
    const passwordHash = await bcrypt.hash(newPassword, 12);

    // Update password and consume token atomically
    const result = await prisma.$transaction(async (tx) => {
      const consumedToken = await tx.passwordResetToken.updateMany({
        where: {
          id: resetRecord.id,
          usedAt: null,
          expiresAt: { gt: new Date() }
        },
        data: {
          usedAt: new Date()
        }
      });

      if (consumedToken.count !== 1) {
        return false;
      }

      await tx.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash }
      });

      return true;
    });

    if (!result) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired password reset link."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Password reset successfully. Please log in again."
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to reset password."
    });
  }
});

export default router;
