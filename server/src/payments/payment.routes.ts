
import express from "express";
import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import {
  UserRole,
  PaymentMethod,
  PaymentStatus,
  OrderStatus
} from "@prisma/client";

const router = express.Router();

// =====================================================
// CREATE PAYMENT
// POST /api/payments
// AUTHENTICATED CUSTOMERS
// =====================================================

router.post("/", authenticate, async (req, res) => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required."
      });
      return;
    }

    const { orderId, method } = req.body;

    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({
        success: false,
        message: "A valid order ID is required."
      });
      return;
    }

    const allowedMethods = Object.values(PaymentMethod);

    if (!allowedMethods.includes(method)) {
      res.status(400).json({
        success: false,
        message: "Invalid payment method."
      });
      return;
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: req.userId
      },
      include: {
        payments: true
      }
    });

    if (!order) {
      res.status(404).json({
        success: false,
        message: "Order not found."
      });
      return;
    }

    if (
      order.status === OrderStatus.CANCELLED ||
      order.status === OrderStatus.AWAITING_PRESCRIPTION
    ) {
      res.status(409).json({
        success: false,
        message: "This order is not ready for payment."
      });
      return;
    }

    if (
      order.payments.some(
        payment => payment.status === PaymentStatus.PAID
      )
    ) {
      res.status(409).json({
        success: false,
        message: "This order has already been paid."
      });
      return;
    }

    const payment = await prisma.payment.create({
      data: {
        orderId,
        method,
        amount: order.totalAmount,
        status: PaymentStatus.PENDING
      }
    });

    res.status(201).json({
      success: true,
      message: "Payment created successfully. Awaiting payment confirmation.",
      data: payment
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to create payment."
    });
  }
});

// =====================================================
// GET CUSTOMER PAYMENT HISTORY
// GET /api/payments/mine
// AUTHENTICATED CUSTOMERS
// =====================================================

router.get("/mine", authenticate, async (req, res) => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required."
      });
      return;
    }

    const payments = await prisma.payment.findMany({
      where: {
        order: {
          userId: req.userId
        }
      },

      include: {
        order: {
          select: {
            id: true,
            status: true,
            totalAmount: true,
            currency: true
          }
        }
      },

      orderBy: {
        createdAt: "desc"
      }
    });

    res.status(200).json({
      success: true,
      message: "Payment history retrieved successfully!",
      data: payments
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve payment history."
    });
  }
});

// =====================================================
// GET ALL PAYMENTS
// GET /api/payments
// ADMIN ONLY
// =====================================================

router.get(
  "/",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (_req, res) => {
    try {
      const payments = await prisma.payment.findMany({
        include: {
          order: {
            select: {
              id: true,
              userId: true,
              status: true,
              totalAmount: true,
              currency: true
            }
          }
        },

        orderBy: {
          createdAt: "desc"
        }
      });

      res.status(200).json({
        success: true,
        message: "Payments retrieved successfully!",
        data: payments
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve payments."
      });
    }
  }
);

// =====================================================
// GET SINGLE PAYMENT
// GET /api/payments/:id
// CUSTOMER OWNER OR ADMIN
// =====================================================

router.get("/:id", authenticate, async (req, res) => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required."
      });
      return;
    }

    const paymentId = Number(req.params.id);

    if (!Number.isInteger(paymentId) || paymentId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid payment ID."
      });
      return;
    }

    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        OR: [
          {
            order: {
              userId: req.userId
            }
          },
          {
            order: {
              user: {
                role: UserRole.ADMIN
              }
            }
          }
        ]
      },

      include: {
        order: {
          select: {
            id: true,
            userId: true,
            status: true,
            totalAmount: true,
            currency: true
          }
        }
      }
    });

    if (!payment) {
      res.status(404).json({
        success: false,
        message: "Payment not found."
      });
      return;
    }

    // Verify whether the requesting user is an administrator.
    const requestingUser = await prisma.user.findUnique({
      where: {
        id: req.userId
      },
      select: {
        role: true
      }
    });

    if (
      payment.order.userId !== req.userId &&
      requestingUser?.role !== UserRole.ADMIN
    ) {
      res.status(403).json({
        success: false,
        message: "Access denied."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Payment retrieved successfully!",
      data: payment
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve payment."
    });
  }
});

export default router;
