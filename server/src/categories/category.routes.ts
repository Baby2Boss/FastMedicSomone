
import express from "express";
import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { UserRole } from "@prisma/client";

const router = express.Router();

// =====================================================
// GET ALL ACTIVE CATEGORIES
// GET /api/categories
// PUBLIC
// =====================================================

router.get("/", async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: {
        isActive: true
      },
      orderBy: {
        name: "asc"
      }
    });

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully!",
      data: categories
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve categories."
    });
  }
});

// =====================================================
// GET ONE CATEGORY
// GET /api/categories/:id
// PUBLIC
// =====================================================

router.get("/:id", async (req, res) => {
  try {
    const categoryId = Number(req.params.id);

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
      },
      include: {
        products: {
          where: {
            isAvailable: true
          }
        }
      }
    });

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Category retrieved successfully!",
      data: category
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve category."
    });
  }
});

// =====================================================
// CREATE CATEGORY
// POST /api/categories
// ADMIN ONLY
// =====================================================

router.post(
  "/",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (req, res) => {
    try {
      const { name, description, imageUrl } = req.body;

      if (
        typeof name !== "string" ||
        !name.trim()
      ) {
        res.status(400).json({
          success: false,
          message: "Category name is required."
        });
        return;
      }

      const existingCategory = await prisma.category.findUnique({
        where: {
          name: name.trim()
        }
      });

      if (existingCategory) {
        res.status(409).json({
          success: false,
          message: "A category with this name already exists."
        });
        return;
      }

      const category = await prisma.category.create({
        data: {
          name: name.trim(),
          description:
            typeof description === "string"
              ? description.trim() || null
              : null,
          imageUrl:
            typeof imageUrl === "string"
              ? imageUrl.trim() || null
              : null
        }
      });

      res.status(201).json({
        success: true,
        message: "Category created successfully!",
        data: category
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to create category."
      });
    }
  }
);

// =====================================================
// UPDATE CATEGORY
// PUT /api/categories/:id
// ADMIN ONLY
// =====================================================

router.put(
  "/:id",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (req, res) => {
    try {
      const categoryId = Number(req.params.id);

      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        res.status(400).json({
          success: false,
          message: "Invalid category ID."
        });
        return;
      }

      const { name, description, imageUrl, isActive } = req.body;

      const existingCategory = await prisma.category.findUnique({
        where: {
          id: categoryId
        }
      });

      if (!existingCategory) {
        res.status(404).json({
          success: false,
          message: "Category not found."
        });
        return;
      }

      if (
        name !== undefined &&
        (typeof name !== "string" || !name.trim())
      ) {
        res.status(400).json({
          success: false,
          message: "Category name cannot be empty."
        });
        return;
      }

      if (
        description !== undefined &&
        description !== null &&
        typeof description !== "string"
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid category description."
        });
        return;
      }

      if (
        imageUrl !== undefined &&
        imageUrl !== null &&
        typeof imageUrl !== "string"
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid category image URL."
        });
        return;
      }

      if (
        isActive !== undefined &&
        typeof isActive !== "boolean"
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid category status."
        });
        return;
      }

      if (name !== undefined) {
        const duplicateCategory = await prisma.category.findFirst({
          where: {
            name: name.trim(),
            id: {
              not: categoryId
            }
          }
        });

        if (duplicateCategory) {
          res.status(409).json({
            success: false,
            message: "Another category already uses this name."
          });
          return;
        }
      }

      const updatedCategory = await prisma.category.update({
        where: {
          id: categoryId
        },
        data: {
          ...(name !== undefined && {
            name: name.trim()
          }),
          ...(description !== undefined && {
            description:
              typeof description === "string"
                ? description.trim() || null
                : null
          }),
          ...(imageUrl !== undefined && {
            imageUrl:
              typeof imageUrl === "string"
                ? imageUrl.trim() || null
                : null
          }),
          ...(isActive !== undefined && {
            isActive
          })
        }
      });

      res.status(200).json({
        success: true,
        message: "Category updated successfully!",
        data: updatedCategory
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to update category."
      });
    }
  }
);

// =====================================================
// DELETE CATEGORY
// DELETE /api/categories/:id
// ADMIN ONLY
// =====================================================

router.delete(
  "/:id",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (req, res) => {
    try {
      const categoryId = Number(req.params.id);

      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        res.status(400).json({
          success: false,
          message: "Invalid category ID."
        });
        return;
      }

      const category = await prisma.category.findUnique({
        where: {
          id: categoryId
        }
      });

      if (!category) {
        res.status(404).json({
          success: false,
          message: "Category not found."
        });
        return;
      }

      // Prevent deletion if products are associated with it.
      const productCount = await prisma.product.count({
        where: {
          categoryId
        }
      });

      if (productCount > 0) {
        res.status(409).json({
          success: false,
          message: "This category contains products. Deactivate it instead."
        });
        return;
      }

      await prisma.category.delete({
        where: {
          id: categoryId
        }
      });

      res.status(200).json({
        success: true,
        message: "Category deleted successfully!"
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to delete category."
      });
    }
  }
);

export default router;
