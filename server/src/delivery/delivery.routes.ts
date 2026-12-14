
import express from "express";
import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { DeliveryStatus, UserRole } from "@prisma/client";

const router = express.Router();

// =====================================================
// ADMIN: GET ALL DELIVERIES
// GET /api/delivery
// =====================================================

router.get(
  "/",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (_req, res) => {
    try {
      const deliveries = await prisma.delivery.findMany({
        include: {
          order: {
            select: {
              id: true,
              deliveryRecipientName: true,
              deliveryPhone: true,
              deliveryAddress: true,
              deliveryCity: true,
              status: true
            }
          },
          courier: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true
            }
          },
          updates: {
            orderBy: { createdAt: "desc" }
          }
        },
        orderBy: { createdAt: "desc" }
      });

      res.status(200).json({
        success: true,
        message: "Deliveries retrieved successfully!",
        data: deliveries
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve deliveries."
      });
    }
  }
);

// =====================================================
// ADMIN: CREATE DELIVERY
// POST /api/delivery
// =====================================================

router.post(
  "/",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (req, res) => {
    try {
      const { orderId, courierId } = req.body;

      if (!Number.isInteger(orderId) || orderId <= 0) {
        res.status(400).json({
          success: false,
          message: "A valid orderId is required."
        });
        return;
      }

      if (
        courierId !== undefined &&
        (!Number.isInteger(courierId) || courierId <= 0)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid courierId."
        });
        return;
      }

      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { delivery: true }
      });

      if (!order) {
        res.status(404).json({
          success: false,
          message: "Order not found."
        });
        return;
      }

      if (
        order.status === "CANCELLED" ||
        order.status === "AWAITING_PRESCRIPTION"
      ) {
        res.status(400).json({
          success: false,
          message: "This order is not ready for delivery."
        });
        return;
      }

      if (order.delivery) {
        res.status(409).json({
          success: false,
          message: "A delivery already exists for this order."
        });
        return;
      }

      if (courierId !== undefined) {
        const courier = await prisma.user.findFirst({
          where: {
            id: courierId,
            role: UserRole.COURIER
          }
        });

        if (!courier) {
          res.status(404).json({
            success: false,
            message: "Courier not found."
          });
          return;
        }
      }

      const trackingNumber =
        `FMS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      const delivery = await prisma.delivery.create({
        data: {
          orderId,
          courierId: courierId ?? null,
          trackingNumber,
          status: courierId
            ? DeliveryStatus.ASSIGNED
            : DeliveryStatus.PENDING,
          assignedAt: courierId ? new Date() : null,
          updates: {
            create: {
              status: courierId
                ? DeliveryStatus.ASSIGNED
                : DeliveryStatus.PENDING,
              description: courierId
                ? "Courier assigned to delivery."
                : "Delivery created and awaiting courier assignment."
            }
          }
        },
        include: {
          order: true,
          courier: true,
          updates: true
        }
      });

      res.status(201).json({
        success: true,
        message: "Delivery created successfully!",
        data: delivery
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Failed to create delivery."
      });
    }
  }
);

// =====================================================
// ADMIN: ASSIGN OR REASSIGN COURIER
// PATCH /api/delivery/:id/assign
// =====================================================

router.patch(
  "/:id/assign",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (req, res) => {
    try {
      const deliveryId = Number(req.params.id);
      const { courierId } = req.body;

      if (!Number.isInteger(deliveryId) || deliveryId <= 0) {
        res.status(400).json({
          success: false,
          message: "Invalid delivery ID."
        });
        return;
      }

      if (!Number.isInteger(courierId) || courierId <= 0) {
        res.status(400).json({
          success: false,
          message: "A valid courierId is required."
        });
        return;
      }

      const courier = await prisma.user.findFirst({
        where: {
          id: courierId,
          role: UserRole.COURIER
        }
      });

      if (!courier) {
        res.status(404).json({
          success: false,
          message: "Courier not found."
        });
        return;
      }

      const delivery = await prisma.delivery.findUnique({
        where: { id: deliveryId }
      });

      if (!delivery) {
        res.status(404).json({
          success: false,
          message: "Delivery not found."
        });
        return;
      }

      if (
        delivery.status === DeliveryStatus.DELIVERED ||
        delivery.status === DeliveryStatus.FAILED
      ) {
        res.status(400).json({
          success: false,
          message: "This delivery can no longer be reassigned."
        });
        return;
      }

      const updatedDelivery = await prisma.$transaction(async (tx) => {
        const updated = await tx.delivery.update({
          where: { id: deliveryId },
          data: {
            courierId,
            status: DeliveryStatus.ASSIGNED,
            assignedAt: new Date()
          }
        });

        await tx.deliveryUpdate.create({
          data: {
            deliveryId,
            status: DeliveryStatus.ASSIGNED,
            description: "Courier assigned or reassigned."
          }
        });

        return updated;
      });

      res.status(200).json({
        success: true,
        message: "Courier assigned successfully!",
        data: updatedDelivery
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Failed to assign courier."
      });
    }
  }
);

// =====================================================
// COURIER: UPDATE DELIVERY STATUS
// PATCH /api/delivery/:id/status
// =====================================================

router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles(UserRole.COURIER),
  async (req, res) => {
    try {
      const deliveryId = Number(req.params.id);
      const { status, description, location, latitude, longitude } = req.body;

      const allowedTransitions: Record<string, DeliveryStatus[]> = {
        [DeliveryStatus.ASSIGNED]: [DeliveryStatus.PICKED_UP],
        [DeliveryStatus.PICKED_UP]: [DeliveryStatus.IN_TRANSIT],
        [DeliveryStatus.IN_TRANSIT]: [
          DeliveryStatus.DELIVERED,
          DeliveryStatus.FAILED
        ]
      };

      if (!Number.isInteger(deliveryId) || deliveryId <= 0) {
        res.status(400).json({
          success: false,
          message: "Invalid delivery ID."
        });
        return;
      }

      if (
        typeof status !== "string" ||
        !Object.values(DeliveryStatus).includes(status as DeliveryStatus)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid delivery status."
        });
        return;
      }

      const delivery = await prisma.delivery.findFirst({
        where: {
          id: deliveryId,
          courierId: req.userId
        }
      });

      if (!delivery) {
        res.status(404).json({
          success: false,
          message: "Assigned delivery not found."
        });
        return;
      }

      if (!allowedTransitions[delivery.status]?.includes(status as DeliveryStatus)) {
        res.status(400).json({
          success: false,
          message: `Cannot change delivery from ${delivery.status} to ${status}.`
        });
        return;
      }

      if (
        latitude !== undefined &&
        (typeof latitude !== "number" || latitude < -90 || latitude > 90)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid latitude."
        });
        return;
      }

      if (
        longitude !== undefined &&
        (typeof longitude !== "number" || longitude < -180 || longitude > 180)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid longitude."
        });
        return;
      }

      const updatedDelivery = await prisma.$transaction(async (tx) => {
        const updated = await tx.delivery.update({
          where: { id: deliveryId },
          data: {
            status: status as DeliveryStatus,
            ...(status === DeliveryStatus.PICKED_UP
              ? { pickedUpAt: new Date() }
              : {}),
            ...(status === DeliveryStatus.DELIVERED
              ? { deliveredAt: new Date() }
              : {})
          }
        });

        await tx.deliveryUpdate.create({
          data: {
            deliveryId,
            status: status as DeliveryStatus,
            description:
              typeof description === "string" ? description : null,
            location: typeof location === "string" ? location : null,
            latitude: latitude ?? null,
            longitude: longitude ?? null
          }
        });

        if (status === DeliveryStatus.DELIVERED) {
          await tx.order.update({
            where: { id: delivery.orderId },
            data: { status: "DELIVERED" }
          });
        }

        return updated;
      });

      res.status(200).json({
        success: true,
        message: "Delivery status updated successfully!",
        data: updatedDelivery
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Failed to update delivery status."
      });
    }
  }
);

// =====================================================
// CUSTOMER: TRACK OWN DELIVERY
// GET /api/delivery/track/:orderId
// =====================================================

router.get("/track/:orderId", authenticate, async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
      return;
    }

    const delivery = await prisma.delivery.findFirst({
      where: {
        orderId,
        order: {
          userId: req.userId
        }
      },
      include: {
        courier: {
          select: {
            firstName: true,
            phone: true
          }
        },
        updates: {
          orderBy: { createdAt: "desc" }
        },
        order: {
          select: {
            id: true,
            status: true,
            deliveryAddress: true,
            deliveryCity: true
          }
        }
      }
    });

    if (!delivery) {
      res.status(404).json({
        success: false,
        message: "Delivery not found for this order."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Delivery tracking retrieved successfully!",
      data: delivery
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve delivery tracking."
    });
  }
});

// =====================================================
// COURIER: GET MY ASSIGNED DELIVERIES
// GET /api/delivery/my-deliveries
// =====================================================

router.get(
  "/my-deliveries",
  authenticate,
  authorizeRoles(UserRole.COURIER),
  async (req, res) => {
    try {
      const deliveries = await prisma.delivery.findMany({
        where: {
          courierId: req.userId
        },
        include: {
          order: true,
          updates: {
            orderBy: { createdAt: "desc" }
          }
        },
        orderBy: { createdAt: "desc" }
      });

      res.status(200).json({
        success: true,
        message: "Your assigned deliveries retrieved successfully!",
        data: deliveries
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve assigned deliveries."
      });
    }
  }
);

export default router;
