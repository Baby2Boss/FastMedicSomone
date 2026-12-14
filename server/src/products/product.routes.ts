
import express from "express";
import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { UserRole, Prisma } from "@prisma/client";

const router = express.Router();

// =====================================================
// GET ALL AVAILABLE PRODUCTS
// GET /api/products
// PUBLIC
// =====================================================

router.get("/", async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: {
        isAvailable: true,
        category: {
          isActive: true
        }
      },
      include: {
        category: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.status(200).json({
      success: true,
      message: "Products retrieved successfully!",
      data: products
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve products."
    });
  }
});

// =====================================================
// CREATE PRODUCT
// POST /api/products
// ADMIN ONLY
// =====================================================

router.post(
  "/",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (req, res) => {
    try {
      const {
        categoryId,
        name,
        description,
        sku,
        manufacturer,
        activeIngredient,
        dosage,
        form,
        price,
        stock,
        imageUrl,
        requiresPrescription,
        isAvailable
      } = req.body;

      // Validate category ID
      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        res.status(400).json({
          success: false,
          message: "A valid category ID is required."
        });
        return;
      }

      // Validate required fields
      if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof description !== "string" ||
        !description.trim()
      ) {
        res.status(400).json({
          success: false,
          message: "Product name and description are required."
        });
        return;
      }

      // Validate price
      const productPrice = Number(price);

      if (
        price === undefined ||
        !Number.isFinite(productPrice) ||
        productPrice <= 0
      ) {
        res.status(400).json({
          success: false,
          message: "Price must be greater than zero."
        });
        return;
      }

      // Validate stock
      const productStock = stock === undefined ? 0 : stock;

      if (!Number.isInteger(productStock) || productStock < 0) {
        res.status(400).json({
          success: false,
          message: "Stock must be a non-negative whole number."
        });
        return;
      }

      // Validate optional boolean fields
      if (
        requiresPrescription !== undefined &&
        typeof requiresPrescription !== "boolean"
      ) {
        res.status(400).json({
          success: false,
          message: "requiresPrescription must be true or false."
        });
        return;
      }

      if (
        isAvailable !== undefined &&
        typeof isAvailable !== "boolean"
      ) {
        res.status(400).json({
          success: false,
          message: "isAvailable must be true or false."
        });
        return;
      }

      // Check category
      const categoryExists = await prisma.category.findFirst({
        where: {
          id: categoryId,
          isActive: true
        }
      });

      if (!categoryExists) {
        res.status(404).json({
          success: false,
          message: "Active category not found."
        });
        return;
      }

      // Create product
      const product = await prisma.product.create({
        data: {
          categoryId,
          name: name.trim(),
          description: description.trim(),
          sku: typeof sku === "string" ? sku.trim() || null : null,
          manufacturer:
            typeof manufacturer === "string"
              ? manufacturer.trim() || null
              : null,
          activeIngredient:
            typeof activeIngredient === "string"
              ? activeIngredient.trim() || null
              : null,
          dosage:
            typeof dosage === "string"
              ? dosage.trim() || null
              : null,
          form:
            typeof form === "string"
              ? form.trim() || null
              : null,
          price: productPrice,
          stock: productStock,
          imageUrl:
            typeof imageUrl === "string"
              ? imageUrl.trim() || null
              : null,
          requiresPrescription: requiresPrescription ?? false,
          isAvailable: isAvailable ?? true
        },
        include: {
          category: true
        }
      });

      res.status(201).json({
        success: true,
        message: "Product created successfully!",
        data: product
      });

    } catch (error) {
      console.error(error);

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        res.status(409).json({
          success: false,
          message: "A product with this SKU already exists."
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: "Failed to create product."
      });
    }
  }
);

// =====================================================
// GET ONE PRODUCT
// GET /api/products/:id
// PUBLIC
// =====================================================

router.get("/:id", async (req, res) => {
  try {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
      return;
    }

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        isAvailable: true
      },
      include: {
        category: true,
        batches: {
          where: {
            expiryDate: {
              gt: new Date()
            },
            quantity: {
              gt: 0
            }
          },
          orderBy: {
            expiryDate: "asc"
          }
        }
      }
    });

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Product retrieved successfully!",
      data: product
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve product."
    });
  }
});

// =====================================================
// UPDATE PRODUCT
// PUT /api/products/:id
// ADMIN ONLY
// =====================================================

router.put(
  "/:id",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (req, res) => {
    try {
      const productId = Number(req.params.id);

      if (!Number.isInteger(productId) || productId <= 0) {
        res.status(400).json({
          success: false,
          message: "Invalid product ID."
        });
        return;
      }

      const {
        categoryId,
        name,
        description,
        sku,
        manufacturer,
        activeIngredient,
        dosage,
        form,
        price,
        stock,
        imageUrl,
        requiresPrescription,
        isAvailable
      } = req.body;

      const existingProduct = await prisma.product.findUnique({
        where: {
          id: productId
        }
      });

      if (!existingProduct) {
        res.status(404).json({
          success: false,
          message: "Product not found."
        });
        return;
      }

      if (
        name !== undefined &&
        (typeof name !== "string" || !name.trim())
      ) {
        res.status(400).json({
          success: false,
          message: "Product name cannot be empty."
        });
        return;
      }

      if (
        description !== undefined &&
        (typeof description !== "string" || !description.trim())
      ) {
        res.status(400).json({
          success: false,
          message: "Product description cannot be empty."
        });
        return;
      }

      if (categoryId !== undefined) {
        if (!Number.isInteger(categoryId) || categoryId <= 0) {
          res.status(400).json({
            success: false,
            message: "Invalid category ID."
          });
          return;
        }

        const category = await prisma.category.findFirst({
          where: {
            id: categoryId,
            isActive: true
          }
        });

        if (!category) {
          res.status(404).json({
            success: false,
            message: "Active category not found."
          });
          return;
        }
      }

      if (price !== undefined) {
        const productPrice = Number(price);

        if (!Number.isFinite(productPrice) || productPrice <= 0) {
          res.status(400).json({
            success: false,
            message: "Price must be greater than zero."
          });
          return;
        }
      }

      if (
        stock !== undefined &&
        (!Number.isInteger(stock) || stock < 0)
      ) {
        res.status(400).json({
          success: false,
          message: "Stock must be a non-negative whole number."
        });
        return;
      }

      if (
        requiresPrescription !== undefined &&
        typeof requiresPrescription !== "boolean"
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid prescription requirement."
        });
        return;
      }

      if (
        isAvailable !== undefined &&
        typeof isAvailable !== "boolean"
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid product availability."
        });
        return;
      }

      if (
        sku !== undefined &&
        sku !== null &&
        typeof sku !== "string"
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid SKU."
        });
        return;
      }

      const updatedProduct = await prisma.product.update({
        where: {
          id: productId
        },
        data: {
          ...(categoryId !== undefined && { categoryId }),
          ...(name !== undefined && { name: name.trim() }),
          ...(description !== undefined && { description: description.trim() }),
          ...(sku !== undefined && {
            sku: typeof sku === "string" ? sku.trim() || null : null
          }),
          ...(manufacturer !== undefined && {
            manufacturer: typeof manufacturer === "string"
              ? manufacturer.trim() || null
              : null
          }),
          ...(activeIngredient !== undefined && {
            activeIngredient: typeof activeIngredient === "string"
              ? activeIngredient.trim() || null
              : null
          }),
          ...(dosage !== undefined && {
            dosage: typeof dosage === "string"
              ? dosage.trim() || null
              : null
          }),
          ...(form !== undefined && {
            form: typeof form === "string"
              ? form.trim() || null
              : null
          }),
          ...(price !== undefined && { price: Number(price) }),
          ...(stock !== undefined && { stock }),
          ...(imageUrl !== undefined && {
            imageUrl: typeof imageUrl === "string"
              ? imageUrl.trim() || null
              : null
          }),
          ...(requiresPrescription !== undefined && {
            requiresPrescription
          }),
          ...(isAvailable !== undefined && { isAvailable })
        },
        include: {
          category: true
        }
      });

      res.status(200).json({
        success: true,
        message: "Product updated successfully!",
        data: updatedProduct
      });

    } catch (error) {
      console.error(error);

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        res.status(409).json({
          success: false,
          message: "This SKU is already used by another product."
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: "Failed to update product."
      });
    }
  }
);

// =====================================================
// DEACTIVATE PRODUCT
// DELETE /api/products/:id
// ADMIN ONLY
// =====================================================

router.delete(
  "/:id",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (req, res) => {
    try {
      const productId = Number(req.params.id);

      if (!Number.isInteger(productId) || productId <= 0) {
        res.status(400).json({
          success: false,
          message: "Invalid product ID."
        });
        return;
      }

      const existingProduct = await prisma.product.findUnique({
        where: {
          id: productId
        }
      });

      if (!existingProduct) {
        res.status(404).json({
          success: false,
          message: "Product not found."
        });
        return;
      }

      await prisma.product.update({
        where: {
          id: productId
        },
        data: {
          isAvailable: false
        }
      });

      res.status(200).json({
        success: true,
        message: "Product deactivated successfully!"
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to deactivate product."
      });
    }
  }
);

// =====================================================
// EXPORT ROUTER
// =====================================================

export default router;
