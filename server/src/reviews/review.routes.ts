
import express from "express";
import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { ReviewStatus, UserRole, OrderStatus } from "@prisma/client";

const router = express.Router();

// =====================================================
// CREATE REVIEW
// POST /api/reviews
// CUSTOMER ONLY
// =====================================================

router.post(
  "/",
  authenticate,
  authorizeRoles(UserRole.CUSTOMER),
  async (req, res) => {
    try {
      const userId = req.userId!;
      const { productId, rating, comment } = req.body;

      if (!Number.isInteger(productId) || productId <= 0) {
        res.status(400).json({
          success: false,
          message: "A valid product ID is required."
        });
        return;
      }

      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        res.status(400).json({
          success: false,
          message: "Rating must be an integer between 1 and 5."
        });
        return;
      }

      if (
        comment !== undefined &&
        comment !== null &&
        typeof comment !== "string"
      ) {
        res.status(400).json({
          success: false,
          message: "Comment must be a string."
        });
        return;
      }

      const product = await prisma.product.findUnique({
        where: { id: productId },
        select: { id: true }
      });

      if (!product) {
        res.status(404).json({
          success: false,
          message: "Product not found."
        });
        return;
      }

      // Customer must have a delivered order containing this product.
      const deliveredPurchase = await prisma.orderItem.findFirst({
        where: {
          productId,
          order: {
            userId,
            status: OrderStatus.DELIVERED
          }
        }
      });

      if (!deliveredPurchase) {
        res.status(403).json({
          success: false,
          message: "You can only review products from delivered orders."
        });
        return;
      }

      const review = await prisma.review.create({
        data: {
          userId,
          productId,
          rating,
          comment: comment?.trim() || null,
          status: ReviewStatus.PENDING
        },
        include: {
          product: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      res.status(201).json({
        success: true,
        message: "Review submitted successfully. It is awaiting moderation.",
        data: review
      });

    } catch (error: any) {
      if (error.code === "P2002") {
        res.status(409).json({
          success: false,
          message: "You have already reviewed this product."
        });
        return;
      }

      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to submit review."
      });
    }
  }
);

// =====================================================
// GET MY REVIEWS
// GET /api/reviews/mine
// CUSTOMER ONLY
// =====================================================

router.get(
  "/mine",
  authenticate,
  authorizeRoles(UserRole.CUSTOMER),
  async (req, res) => {
    try {
      const reviews = await prisma.review.findMany({
        where: {
          userId: req.userId
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              imageUrl: true
            }
          }
        },
        orderBy: {
          createdAt: "desc"
        }
      });

      res.json({
        success: true,
        message: "Your reviews retrieved successfully.",
        data: reviews
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve your reviews."
      });
    }
  }
);

// =====================================================
// GET APPROVED REVIEWS FOR A PRODUCT
// GET /api/reviews/product/:productId
// PUBLIC
// =====================================================

router.get("/product/:productId", async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
      return;
    }

    const reviews = await prisma.review.findMany({
      where: {
        productId,
        status: ReviewStatus.APPROVED
      },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        user: {
          select: {
            firstName: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((total, review) => total + review.rating, 0) /
          reviews.length
        : 0;

    res.json({
      success: true,
      message: "Product reviews retrieved successfully.",
      data: {
        reviews,
        totalReviews: reviews.length,
        averageRating: Number(averageRating.toFixed(2))
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve product reviews."
    });
  }
});

// =====================================================
// GET PENDING REVIEWS
// GET /api/reviews/pending
// ADMIN / PHARMACIST
// =====================================================

router.get(
  "/pending",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.PHARMACIST),
  async (req, res) => {
    try {
      const reviews = await prisma.review.findMany({
        where: {
          status: ReviewStatus.PENDING
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          product: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: {
          createdAt: "asc"
        }
      });

      res.json({
        success: true,
        message: "Pending reviews retrieved successfully.",
        data: reviews
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve pending reviews."
      });
    }
  }
);

// =====================================================
// MODERATE REVIEW
// PATCH /api/reviews/:id/moderate
// ADMIN / PHARMACIST
// =====================================================

router.patch(
  "/:id/moderate",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.PHARMACIST),
  async (req, res) => {
    try {
      const reviewId = Number(req.params.id);
      const { status } = req.body;

      if (!Number.isInteger(reviewId) || reviewId <= 0) {
        res.status(400).json({
          success: false,
          message: "Invalid review ID."
        });
        return;
      }

      if (
        status !== ReviewStatus.APPROVED &&
        status !== ReviewStatus.REJECTED
      ) {
        res.status(400).json({
          success: false,
          message: "Status must be APPROVED or REJECTED."
        });
        return;
      }

      const result = await prisma.review.updateMany({
        where: {
          id: reviewId,
          status: ReviewStatus.PENDING
        },
        data: { status }
      });

      if (result.count === 0) {
        res.status(404).json({
          success: false,
          message: "Pending review not found."
        });
        return;
      }

      const review = await prisma.review.findUnique({
        where: { id: reviewId },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          },
          product: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      res.json({
        success: true,
        message: `Review ${status.toLowerCase()} successfully.`,
        data: review
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to moderate review."
      });
    }
  }
);

// =====================================================
// UPDATE MY REVIEW
// PUT /api/reviews/:id
// CUSTOMER ONLY
// =====================================================

router.put(
  "/:id",
  authenticate,
  authorizeRoles(UserRole.CUSTOMER),
  async (req, res) => {
    try {
      const reviewId = Number(req.params.id);
      const userId = req.userId!;
      const { rating, comment } = req.body;

      if (!Number.isInteger(reviewId) || reviewId <= 0) {
        res.status(400).json({
          success: false,
          message: "Invalid review ID."
        });
        return;
      }

      if (
        rating !== undefined &&
        (!Number.isInteger(rating) || rating < 1 || rating > 5)
      ) {
        res.status(400).json({
          success: false,
          message: "Rating must be an integer between 1 and 5."
        });
        return;
      }

      if (
        comment !== undefined &&
        comment !== null &&
        typeof comment !== "string"
      ) {
        res.status(400).json({
          success: false,
          message: "Comment must be a string."
        });
        return;
      }

      if (rating === undefined && comment === undefined) {
        res.status(400).json({
          success: false,
          message: "Provide a rating or comment to update."
        });
        return;
      }

      const existingReview = await prisma.review.findFirst({
        where: {
          id: reviewId,
          userId
        }
      });

      if (!existingReview) {
        res.status(404).json({
          success: false,
          message: "Review not found."
        });
        return;
      }

      const review = await prisma.review.update({
        where: { id: reviewId },
        data: {
          ...(rating !== undefined && { rating }),
          ...(comment !== undefined && {
            comment: comment?.trim() || null
          }),
          status: ReviewStatus.PENDING
        }
      });

      res.json({
        success: true,
        message: "Review updated and submitted for moderation.",
        data: review
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to update review."
      });
    }
  }
);

// =====================================================
// DELETE MY REVIEW
// DELETE /api/reviews/:id
// CUSTOMER ONLY
// =====================================================

router.delete(
  "/:id",
  authenticate,
  authorizeRoles(UserRole.CUSTOMER),
  async (req, res) => {
    try {
      const reviewId = Number(req.params.id);

      if (!Number.isInteger(reviewId) || reviewId <= 0) {
        res.status(400).json({
          success: false,
          message: "Invalid review ID."
        });
        return;
      }

      const result = await prisma.review.deleteMany({
        where: {
          id: reviewId,
          userId: req.userId
        }
      });

      if (result.count === 0) {
        res.status(404).json({
          success: false,
          message: "Review not found."
        });
        return;
      }

      res.json({
        success: true,
        message: "Review deleted successfully."
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to delete review."
      });
    }
  }
);

export default router;
