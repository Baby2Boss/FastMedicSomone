
import express from "express";
import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { CartStatus } from "@prisma/client";

const router = express.Router();

// =====================================================
// HELPER: GET OR CREATE ACTIVE CART
// =====================================================

const getOrCreateCart = async (userId: number) => {
  let cart = await prisma.cart.findFirst({
    where: {
      userId,
      status: CartStatus.ACTIVE
    }
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: {
        userId,
        status: CartStatus.ACTIVE
      }
    });
  }

  return cart;
};

// =====================================================
// GET CUSTOMER CART
// GET /api/cart
// AUTHENTICATED CUSTOMERS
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

    const cart = await getOrCreateCart(req.userId);

    const fullCart = await prisma.cart.findUnique({
      where: {
        id: cart.id
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: {
                  select: {
                    id: true,
                    name: true
                  }
                }
              }
            }
          },
          orderBy: {
            createdAt: "desc"
          }
        }
      }
    });

    if (!fullCart) {
      res.status(404).json({
        success: false,
        message: "Cart not found."
      });
      return;
    }

    const subtotal = fullCart.items.reduce(
      (total, item) =>
        total + Number(item.product.price) * item.quantity,
      0
    );

    res.status(200).json({
      success: true,
      message: "Cart retrieved successfully!",
      data: {
        ...fullCart,
        subtotal: Number(subtotal.toFixed(2)),
        itemCount: fullCart.items.reduce(
          (total, item) => total + item.quantity,
          0
        )
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve cart."
    });
  }
});

// =====================================================
// ADD PRODUCT TO CART
// POST /api/cart/items
// AUTHENTICATED CUSTOMERS
// =====================================================

router.post("/items", authenticate, async (req, res) => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required."
      });
      return;
    }

    const { productId, quantity = 1 } = req.body;

    // Validate product ID
    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({
        success: false,
        message: "A valid product ID is required."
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

    // Find available product
    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        isAvailable: true,
        category: {
          isActive: true
        }
      }
    });

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found or unavailable."
      });
      return;
    }

    // Check stock
    if (product.stock < quantity) {
      res.status(409).json({
        success: false,
        message: "Insufficient stock."
      });
      return;
    }

    const cart = await getOrCreateCart(req.userId);

    // Check whether product is already in cart
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId
        }
      }
    });

    const newQuantity =
      (existingItem?.quantity ?? 0) + quantity;

    if (newQuantity > product.stock) {
      res.status(409).json({
        success: false,
        message: "Requested quantity exceeds available stock."
      });
      return;
    }

    // Add or update cart item
    const cartItem = existingItem
      ? await prisma.cartItem.update({
          where: {
            id: existingItem.id
          },
          data: {
            quantity: newQuantity
          },
          include: {
            product: true
          }
        })
      : await prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productId,
            quantity
          },
          include: {
            product: true
          }
        });

    res.status(200).json({
      success: true,
      message: "Product added to cart successfully!",
      data: cartItem
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to add product to cart."
    });
  }
});

// =====================================================
// UPDATE CART ITEM QUANTITY
// PUT /api/cart/items/:id
// AUTHENTICATED CUSTOMERS
// =====================================================

router.put("/items/:id", authenticate, async (req, res) => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required."
      });
      return;
    }

    const itemId = Number(req.params.id);
    const { quantity } = req.body;

    if (!Number.isInteger(itemId) || itemId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid cart item ID."
      });
      return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number."
      });
      return;
    }

    // Find item belonging to this customer
    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: {
          userId: req.userId,
          status: CartStatus.ACTIVE
        }
      },
      include: {
        product: true
      }
    });

    if (!cartItem) {
      res.status(404).json({
        success: false,
        message: "Cart item not found."
      });
      return;
    }

    if (
      !cartItem.product.isAvailable ||
      cartItem.product.stock < quantity
    ) {
      res.status(409).json({
        success: false,
        message: "Requested quantity is unavailable."
      });
      return;
    }

    const updatedItem = await prisma.cartItem.update({
      where: {
        id: itemId
      },
      data: {
        quantity
      },
      include: {
        product: true
      }
    });

    res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully!",
      data: updatedItem
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to update cart quantity."
    });
  }
});

// =====================================================
// REMOVE PRODUCT FROM CART
// DELETE /api/cart/items/:id
// AUTHENTICATED CUSTOMERS
// =====================================================

router.delete("/items/:id", authenticate, async (req, res) => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required."
      });
      return;
    }

    const itemId = Number(req.params.id);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid cart item ID."
      });
      return;
    }

    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: {
          userId: req.userId,
          status: CartStatus.ACTIVE
        }
      }
    });

    if (!cartItem) {
      res.status(404).json({
        success: false,
        message: "Cart item not found."
      });
      return;
    }

    await prisma.cartItem.delete({
      where: {
        id: itemId
      }
    });

    res.status(200).json({
      success: true,
      message: "Product removed from cart successfully!"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to remove product from cart."
    });
  }
});

// =====================================================
// CLEAR ENTIRE CART
// DELETE /api/cart
// AUTHENTICATED CUSTOMERS
// =====================================================

router.delete("/", authenticate, async (req, res) => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required."
      });
      return;
    }

    const cart = await prisma.cart.findFirst({
      where: {
        userId: req.userId,
        status: CartStatus.ACTIVE
      }
    });

    if (!cart) {
      res.status(404).json({
        success: false,
        message: "Active cart not found."
      });
      return;
    }

    await prisma.cartItem.deleteMany({
      where: {
        cartId: cart.id
      }
    });

    res.status(200).json({
      success: true,
      message: "Cart cleared successfully!"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to clear cart."
    });
  }
});

// =====================================================
// EXPORT ROUTER
// =====================================================

export default router;
