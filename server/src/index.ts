
import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import prisma from "./prisma.js";

// =====================================================
// ROUTE IMPORTS
// =====================================================

import authRoutes from "./auth/auth.routes.js";
import productRoutes from "./products/product.routes.js";
import categoryRoutes from "./categories/category.routes.js";
import inventoryRoutes from "./inventory/inventory.routes.js";
import addressRoutes from "./addresses/address.routes.js";
import cartRoutes from "./cart/cart.routes.js";
import orderRoutes from "./orders/order.routes.js";
import prescriptionRoutes from "./prescriptions/prescription.routes.js";
import paymentRoutes from "./payments/payment.routes.js";
import deliveryRoutes from "./delivery/delivery.routes.js";
import passwordResetRoutes from "./password-reset/password-reset.routes.js";
import notificationRoutes from "./notifications/notification.routes.js";
import reviewRoutes from "./reviews/review.routes.js";
import deliveryZoneRoutes from "./delivery-zone/delivery-zone.routes.js";
import aiAssistantRoutes from "./ai-assistant/ai-assistant.routes.js";

// =====================================================
// MIDDLEWARE IMPORTS
// =====================================================

import { authenticate } from "./middleware/auth.middleware.js";
import { authorizeRoles } from "./middleware/role.middleware.js";
import { UserRole } from "@prisma/client";

// =====================================================
// APPLICATION CONFIGURATION
// =====================================================

const app = express();
const PORT = process.env.PORT || 5000;

// =====================================================
// GLOBAL MIDDLEWARE
// =====================================================

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// =====================================================
// API ROUTES
// =====================================================

// Authentication
app.use("/api/auth", authRoutes);
app.use("/api/password-reset", passwordResetRoutes);

// Products and inventory
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/inventory", inventoryRoutes);

// Customer shopping
app.use("/api/addresses", addressRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

// Prescriptions and payments
app.use("/api/prescriptions", prescriptionRoutes);
app.use("/api/payments", paymentRoutes);

// Delivery and tracking
app.use("/api/delivery", deliveryRoutes);
app.use("/api/delivery-zone", deliveryZoneRoutes);

// Customer engagement
app.use("/api/notifications", notificationRoutes);
app.use("/api/reviews", reviewRoutes);

// AI Pharmacy Assistant
app.use("/api/ai-assistant", aiAssistantRoutes);

// =====================================================
// HEALTH CHECK
// GET /api/health
// =====================================================

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "FastMedicSomone API is running!"
  });
});

// =====================================================
// CUSTOMER PROFILE
// GET /api/profile
// AUTHENTICATED USERS
// =====================================================

app.get("/api/profile", authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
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

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Authenticated profile retrieved successfully!",
      data: user
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve profile."
    });
  }
});

// =====================================================
// ADMIN: GET ALL USERS
// GET /api/admin/users
// ADMIN ONLY
// =====================================================

app.get(
  "/api/admin/users",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (_req, res) => {
    try {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          role: true,
          language: true,
          createdAt: true
        },
        orderBy: {
          createdAt: "desc"
        }
      });

      res.status(200).json({
        success: true,
        message: "Users retrieved successfully!",
        data: users
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve users."
      });
    }
  }
);

// =====================================================
// 404 HANDLER
// =====================================================

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found."
  });
});

// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, () => {
  console.log("------------------------------------");
  console.log("       FASTMEDICSOMONE API");
  console.log("------------------------------------");
  console.log(`Server running on port ${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
  console.log("------------------------------------");
});
