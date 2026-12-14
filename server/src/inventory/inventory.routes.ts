
import express from "express";
import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { UserRole, Prisma } from "@prisma/client";

const router = express.Router();

// Only administrators and pharmacists can manage inventory.
const inventoryAccess = [
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.PHARMACIST)
];

// =====================================================
// GET ALL INVENTORY BATCHES
// GET /api/inventory
// ADMIN / PHARMACIST
// =====================================================

router.get("/", ...inventoryAccess, async (req, res) => {
  try {
    const batches = await prisma.productBatch.findMany({
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            stock: true
          }
        }
      },
      orderBy: {
        expiryDate: "asc"
      }
    });

    res.status(200).json({
      success: true,
      message: "Inventory retrieved successfully!",
      data: batches
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve inventory."
    });
  }
});

// =====================================================
// GET BATCHES FOR ONE PRODUCT
// GET /api/inventory/product/:productId
// ADMIN / PHARMACIST
// =====================================================

router.get(
  "/product/:productId",
  ...inventoryAccess,
  async (req, res) => {
    try {
      const productId = Number(req.params.productId);

      if (!Number.isInteger(productId) || productId <= 0) {
        res.status(400).json({
          success: false,
          message: "Invalid product ID."
        });
        return;
      }

      const product = await prisma.product.findUnique({
        where: {
          id: productId
        }
      });

      if (!product) {
        res.status(404).json({
          success: false,
          message: "Product not found."
        });
        return;
      }

      const batches = await prisma.productBatch.findMany({
        where: {
          productId
        },
        orderBy: {
          expiryDate: "asc"
        }
      });

      res.status(200).json({
        success: true,
        message: "Product inventory retrieved successfully!",
        data: {
          product: {
            id: product.id,
            name: product.name,
            stock: product.stock
          },
          batches
        }
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve product inventory."
      });
    }
  }
);

// =====================================================
// RECEIVE NEW STOCK BATCH
// POST /api/inventory
// ADMIN / PHARMACIST
// =====================================================

router.post("/", ...inventoryAccess, async (req, res) => {
  try {
    const {
      productId,
      batchNumber,
      quantity,
      expiryDate,
      unitCost
    } = req.body;

    // Validate product ID
    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({
        success: false,
        message: "A valid product ID is required."
      });
      return;
    }

    // Validate batch number
    if (
      typeof batchNumber !== "string" ||
      !batchNumber.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Batch number is required."
      });
      return;
    }

    // Validate quantity
    if (!Number.isInteger(quantity) || quantity <= 0) {
      res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number."
      });
      return;
    }

    // Validate expiry date (YYYY-MM-DD)
    if (
      typeof expiryDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)
    ) {
      res.status(400).json({
        success: false,
        message: "Expiry date must use YYYY-MM-DD format."
      });
      return;
    }

    const parsedExpiryDate = new Date(`${expiryDate}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedExpiryDate.getTime()) ||
      parsedExpiryDate.toISOString().slice(0, 10) !== expiryDate
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid expiry date."
      });
      return;
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (parsedExpiryDate <= today) {
      res.status(400).json({
        success: false,
        message: "Cannot receive an already expired batch."
      });
      return;
    }

    // Validate optional unit cost
    let parsedUnitCost: number | undefined;

    if (unitCost !== undefined && unitCost !== null) {
      parsedUnitCost = Number(unitCost);

      if (!Number.isFinite(parsedUnitCost) || parsedUnitCost < 0) {
        res.status(400).json({
          success: false,
          message: "Unit cost must be a non-negative number."
        });
        return;
      }
    }

    // Check product
    const product = await prisma.product.findUnique({
      where: {
        id: productId
      }
    });

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found."
      });
      return;
    }

    // Create batch and update total product stock atomically
    const batch = await prisma.$transaction(async (tx) => {
      const newBatch = await tx.productBatch.create({
        data: {
          productId,
          batchNumber: batchNumber.trim(),
          quantity,
          expiryDate: parsedExpiryDate,
          ...(parsedUnitCost !== undefined && {
            unitCost: parsedUnitCost
          })
        }
      });

      await tx.product.update({
        where: {
          id: productId
        },
        data: {
          stock: {
            increment: quantity
          }
        }
      });

      return newBatch;
    });

    res.status(201).json({
      success: true,
      message: "Inventory batch received successfully!",
      data: batch
    });

  } catch (error) {
    console.error(error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        success: false,
        message: "This batch number already exists for this product."
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to receive inventory batch."
    });
  }
});

// =====================================================
// GET ONE INVENTORY BATCH
// GET /api/inventory/:id
// ADMIN / PHARMACIST
// =====================================================

router.get("/:id", ...inventoryAccess, async (req, res) => {
  try {
    const batchId = Number(req.params.id);

    if (!Number.isInteger(batchId) || batchId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid batch ID."
      });
      return;
    }

    const batch = await prisma.productBatch.findUnique({
      where: {
        id: batchId
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            stock: true
          }
        }
      }
    });

    if (!batch) {
      res.status(404).json({
        success: false,
        message: "Inventory batch not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Inventory batch retrieved successfully!",
      data: batch
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve inventory batch."
    });
  }
});

// =====================================================
// EXPORT ROUTER
// =====================================================

export default router;
