
import express from "express";
import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

import {
  CartStatus,
  OrderStatus,
  DeliveryStatus,
  PaymentStatus,
  UserRole
} from "@prisma/client";

const router = express.Router();

// =====================================================
// CREATE ORDER FROM CUSTOMER CART
// POST /api/orders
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

    const { addressId } = req.body;

    if (
      !Number.isInteger(addressId) ||
      addressId <= 0
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid delivery address ID."
      });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findFirst({
        where: {
          userId: req.userId!,
          status: CartStatus.ACTIVE
        },
        include: {
          items: {
            include: {
              product: {
                include: {
                  category: true
                }
              }
            }
          }
        }
      });

      if (!cart || cart.items.length === 0) {
        throw new Error("EMPTY_CART");
      }

      const address = await tx.address.findFirst({
        where: {
          id: addressId,
          userId: req.userId!
        }
      });

      if (!address) {
        throw new Error("ADDRESS_NOT_FOUND");
      }

      if (address.city.trim().toLowerCase() !== "somone") {
        throw new Error("OUTSIDE_DELIVERY_ZONE");
      }

      let totalAmount = 0;
      let requiresPrescription = false;

      const orderItems = [];

      for (const item of cart.items) {
        const product = item.product;

        if (!product.isAvailable || !product.category.isActive) {
          throw new Error("PRODUCT_UNAVAILABLE");
        }

        if (product.stock < item.quantity) {
          throw new Error("INSUFFICIENT_STOCK");
        }

        if (product.requiresPrescription) {
          requiresPrescription = true;
        }

        const unitPrice = Number(product.price);
        const lineTotal = unitPrice * item.quantity;

        totalAmount += lineTotal;

        orderItems.push({
          productId: product.id,
          productName: product.name,
          quantity: item.quantity,
          unitPrice,
          lineTotal
        });
      }

      const initialStatus = requiresPrescription
        ? OrderStatus.AWAITING_PRESCRIPTION
        : OrderStatus.PENDING;

      // Deduct stock safely.
      for (const item of cart.items) {
        const stockUpdate = await tx.product.updateMany({
          where: {
            id: item.productId,
            isAvailable: true,
            stock: {
              gte: item.quantity
            }
          },
          data: {
            stock: {
              decrement: item.quantity
            }
          }
        });

        if (stockUpdate.count !== 1) {
          throw new Error("INSUFFICIENT_STOCK");
        }
      }

      const order = await tx.order.create({
        data: {
          userId: req.userId!,
          addressId: address.id,
          totalAmount,
          deliveryFee: 0,
          discountAmount: 0,
          currency: "XOF",
          status: initialStatus,

          recipientName: address.recipientName,
          deliveryPhone: address.phone,
          deliveryAddress: address.streetAddress,
          deliveryCity: address.city,
          deliveryLatitude: address.latitude,
          deliveryLongitude: address.longitude,
          deliveryInstructions: address.deliveryInstructions,

          items: {
            create: orderItems
          }
        },
        include: {
          items: true
        }
      });

      // Automatically create delivery for eligible orders.
      let delivery = null;

      if (initialStatus === OrderStatus.PENDING) {
        const trackingNumber =
          `FMS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        delivery = await tx.delivery.create({
          data: {
            orderId: order.id,
            courierId: null,
            trackingNumber,
            status: DeliveryStatus.PENDING,

            updates: {
              create: {
                status: DeliveryStatus.PENDING,
                description:
                  "Order received. Delivery is awaiting courier assignment."
              }
            }
          }
        });
      }

      await tx.cart.update({
        where: {
          id: cart.id
        },
        data: {
          status: CartStatus.CONVERTED
        }
      });

      return {
        ...order,
        delivery
      };
    });

    res.status(201).json({
      success: true,
      message: "Order created successfully!",
      data: result
    });

  } catch (error) {
    console.error(error);

    if (error instanceof Error) {
      const errors: Record<string, { status: number; message: string }> = {
        EMPTY_CART: {
          status: 400,
          message: "Your shopping cart is empty."
        },
        ADDRESS_NOT_FOUND: {
          status: 404,
          message: "Delivery address not found."
        },
        OUTSIDE_DELIVERY_ZONE: {
          status: 400,
          message: "Delivery is currently available only in Somone."
        },
        PRODUCT_UNAVAILABLE: {
          status: 409,
          message: "One or more products are no longer available."
        },
        INSUFFICIENT_STOCK: {
          status: 409,
          message: "Insufficient stock. Please review your cart."
        }
      };

      const knownError = errors[error.message];

      if (knownError) {
        res.status(knownError.status).json({
          success: false,
          message: knownError.message
        });
        return;
      }
    }

    res.status(500).json({
      success: false,
      message: "Failed to create order."
    });
  }
});

// =====================================================
// ADMIN: GET ALL CUSTOMER ORDERS
// GET /api/orders/admin/all
// ADMIN ONLY
// =====================================================

router.get(
  "/admin/all",
  authenticate,
  authorizeRoles(UserRole.ADMIN),
  async (_req, res) => {
    try {
      const orders = await prisma.order.findMany({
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

          items: true,

          payments: true,

          prescriptions: true,

          delivery: {
            include: {
              updates: {
                orderBy: {
                  createdAt: "desc"
                }
              }
            }
          }
        },

        orderBy: {
          createdAt: "desc"
        }
      });

      res.status(200).json({
        success: true,
        message: "All orders retrieved successfully!",
        data: orders
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to retrieve all orders."
      });
    }
  }
);

// =====================================================
// CUSTOMER: GET MY ORDER HISTORY
// GET /api/orders
// =====================================================

router.get("/", authenticate, async (req, res) => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required."
      });
      return;
    }

    const orders = await prisma.order.findMany({
      where: {
        userId: req.userId
      },

      include: {
        items: true,
        payments: true,

        delivery: {
          include: {
            updates: {
              orderBy: {
                createdAt: "desc"
              }
            }
          }
        }
      },

      orderBy: {
        createdAt: "desc"
      }
    });

    res.status(200).json({
      success: true,
      message: "Order history retrieved successfully!",
      data: orders
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve order history."
    });
  }
});

// =====================================================
// CUSTOMER: CANCEL ORDER
// PATCH /api/orders/:id/cancel
// =====================================================

router.patch("/:id/cancel", authenticate, async (req, res) => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required."
      });
      return;
    }

    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
      return;
    }

    const cancelledOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: {
          id: orderId,
          userId: req.userId!
        },

        include: {
          items: true,
          delivery: true,
          payments: true
        }
      });

      if (!order) {
        throw new Error("ORDER_NOT_FOUND");
      }

      if (
        order.status !== OrderStatus.PENDING &&
        order.status !== OrderStatus.AWAITING_PRESCRIPTION
      ) {
        throw new Error("ORDER_CANNOT_BE_CANCELLED");
      }

      if (
        order.payments.some(
          (payment) => payment.status === PaymentStatus.PAID
        )
      ) {
        throw new Error("ORDER_ALREADY_PAID");
      }

      if (
        order.delivery &&
        (
          order.delivery.status !== DeliveryStatus.PENDING ||
          order.delivery.courierId !== null
        )
      ) {
        throw new Error("DELIVERY_ALREADY_ASSIGNED");
      }

      const updated = await tx.order.updateMany({
        where: {
          id: orderId,
          userId: req.userId!,
          status: {
            in: [
              OrderStatus.PENDING,
              OrderStatus.AWAITING_PRESCRIPTION
            ]
          }
        },

        data: {
          status: OrderStatus.CANCELLED
        }
      });

      if (updated.count !== 1) {
        throw new Error("ORDER_CANNOT_BE_CANCELLED");
      }

      // Restore stock.
      for (const item of order.items) {
        if (item.productId !== null) {
          await tx.product.update({
            where: {
              id: item.productId
            },

            data: {
              stock: {
                increment: item.quantity
              }
            }
          });
        }
      }

      // Delete pending, unassigned delivery.
      if (order.delivery) {
        await tx.delivery.delete({
          where: {
            id: order.delivery.id
          }
        });
      }

      return tx.order.findUnique({
        where: {
          id: orderId
        },

        include: {
          items: true
        }
      });
    });

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully!",
      data: cancelledOrder
    });

  } catch (error) {
    console.error(error);

    const errors: Record<string, { status: number; message: string }> = {
      ORDER_NOT_FOUND: {
        status: 404,
        message: "Order not found."
      },
      ORDER_CANNOT_BE_CANCELLED: {
        status: 400,
        message: "This order can no longer be cancelled."
      },
      ORDER_ALREADY_PAID: {
        status: 400,
        message: "This order has already been paid. Please contact support."
      },
      DELIVERY_ALREADY_ASSIGNED: {
        status: 400,
        message: "A courier has already been assigned or delivery has started."
      }
    };

    if (error instanceof Error && errors[error.message]) {
      const knownError = errors[error.message];

      res.status(knownError.status).json({
        success: false,
        message: knownError.message
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to cancel order."
    });
  }
});

// =====================================================
// CUSTOMER: GET SINGLE ORDER
// GET /api/orders/:id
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

    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
      return;
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: req.userId
      },

      include: {
        items: true,
        payments: true,

        delivery: {
          include: {
            updates: {
              orderBy: {
                createdAt: "desc"
              }
            }
          }
        },

        prescriptions: true
      }
    });

    if (!order) {
      res.status(404).json({
        success: false,
        message: "Order not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Order details retrieved successfully!",
      data: order
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve order details."
    });
  }
});

// =====================================================
// EXPORT ROUTER
// =====================================================

export default router;
