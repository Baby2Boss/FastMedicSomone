
import express from "express";
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";

import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import {
  UserRole,
  PrescriptionStatus
} from "@prisma/client";

const router = express.Router();

// =====================================================
// FILE UPLOAD CONFIGURATION
// =====================================================

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, "uploads/prescriptions/");
  },

  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    cb(null, `${randomUUID()}${extension}`);
  }
});

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024
  },

  fileFilter: (_req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      cb(new Error("Only JPG, PNG and PDF files are allowed."));
      return;
    }

    cb(null, true);
  }
});

// =====================================================
// CUSTOMER: UPLOAD PRESCRIPTION
// POST /api/prescriptions
// AUTHENTICATED CUSTOMERS
// =====================================================

router.post(
  "/",
  authenticate,
  upload.single("prescription"),
  async (req, res) => {
    try {
      if (!req.userId) {
        res.status(401).json({
          success: false,
          message: "Authentication required."
        });
        return;
      }

      if (!req.file) {
        res.status(400).json({
          success: false,
          message: "Please upload a prescription file."
        });
        return;
      }

      const { orderId, notes } = req.body;

      let parsedOrderId: number | undefined;

      if (orderId !== undefined && orderId !== "") {
        parsedOrderId = Number(orderId);

        if (
          !Number.isInteger(parsedOrderId) ||
          parsedOrderId <= 0
        ) {
          res.status(400).json({
            success: false,
            message: "Invalid order ID."
          });
          return;
        }

        const order = await prisma.order.findFirst({
          where: {
            id: parsedOrderId,
            userId: req.userId
          }
        });

        if (!order) {
          res.status(404).json({
            success: false,
            message: "Order not found."
          });
          return;
        }
      }

      const prescription = await prisma.prescription.create({
        data: {
          userId: req.userId,
          orderId: parsedOrderId,
          fileUrl: `uploads/prescriptions/${req.file.filename}`,
          notes:
            typeof notes === "string"
              ? notes.trim() || null
              : null
        }
      });

      res.status(201).json({
        success: true,
        message: "Prescription uploaded successfully! Awaiting pharmacist review.",
        data: prescription
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to upload prescription."
      });
    }
  }
);

// =====================================================
// CUSTOMER: GET MY PRESCRIPTIONS
// GET /api/prescriptions/mine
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

    const prescriptions = await prisma.prescription.findMany({
      where: {
        userId: req.userId
      },

      orderBy: {
        createdAt: "desc"
      },

      include: {
        order: {
          select: {
            id: true,
            status: true
          }
        },

        reviewedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: "Your prescriptions retrieved successfully!",
      data: prescriptions
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve prescriptions."
    });
  }
});

// =====================================================
// PHARMACIST: GET PENDING PRESCRIPTIONS
// GET /api/prescriptions/pending
// ADMIN AND PHARMACIST
// =====================================================

router.get(
  "/pending",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.PHARMACIST),
  async (_req, res) => {
    try {
      const prescriptions = await prisma.prescription.findMany({
        where: {
          status: PrescriptionStatus.PENDING
        },

        orderBy: {
          createdAt: "asc"
        },

        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          },

          order: {
            select: {
              id: true,
              status: true
            }
          }
        }
      });

      res.status(200).json({
        success: true,
        message: "Pending prescriptions retrieved successfully!",
        data: prescriptions
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve pending prescriptions."
      });
    }
  }
);

// =====================================================
// PHARMACIST: REVIEW PRESCRIPTION
// PATCH /api/prescriptions/:id/review
// ADMIN AND PHARMACIST
// =====================================================

router.patch(
  "/:id/review",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.PHARMACIST),
  async (req, res) => {
    try {
      if (!req.userId) {
        res.status(401).json({
          success: false,
          message: "Authentication required."
        });
        return;
      }

      const prescriptionId = Number(req.params.id);

      const { status, rejectionReason } = req.body;

      if (
        !Number.isInteger(prescriptionId) ||
        prescriptionId <= 0
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid prescription ID."
        });
        return;
      }

      if (
        status !== PrescriptionStatus.APPROVED &&
        status !== PrescriptionStatus.REJECTED
      ) {
        res.status(400).json({
          success: false,
          message: "Status must be APPROVED or REJECTED."
        });
        return;
      }

      if (
        status === PrescriptionStatus.REJECTED &&
        (
          typeof rejectionReason !== "string" ||
          !rejectionReason.trim()
        )
      ) {
        res.status(400).json({
          success: false,
          message: "A rejection reason is required."
        });
        return;
      }

      const existingPrescription =
        await prisma.prescription.findUnique({
          where: {
            id: prescriptionId
          }
        });

      if (!existingPrescription) {
        res.status(404).json({
          success: false,
          message: "Prescription not found."
        });
        return;
      }

      if (
        existingPrescription.status !==
        PrescriptionStatus.PENDING
      ) {
        res.status(409).json({
          success: false,
          message: "This prescription has already been reviewed."
        });
        return;
      }

      const updatedPrescription =
        await prisma.prescription.updateMany({
          where: {
            id: prescriptionId,
            status: PrescriptionStatus.PENDING
          },

          data: {
            status,
            reviewedById: req.userId,
            reviewedAt: new Date(),
            rejectionReason:
              status === PrescriptionStatus.REJECTED
                ? rejectionReason.trim()
                : null
          }
        });

      if (updatedPrescription.count !== 1) {
        res.status(409).json({
          success: false,
          message: "Prescription was already reviewed."
        });
        return;
      }

      const prescription =
        await prisma.prescription.findUnique({
          where: {
            id: prescriptionId
          }
        });

      res.status(200).json({
        success: true,
        message: `Prescription ${status.toLowerCase()} successfully!`,
        data: prescription
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to review prescription."
      });
    }
  }
);

// =====================================================
// EXPORT ROUTER
// =====================================================

export default router;
