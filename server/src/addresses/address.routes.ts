
import express from "express";
import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = express.Router();

// =====================================================
// CREATE ADDRESS
// POST /api/addresses
// AUTHENTICATED USERS
// =====================================================

router.post("/", authenticate, async (req, res) => {
  try {
    const {
      label,
      recipientName,
      phone,
      streetAddress,
      city,
      region,
      deliveryInstructions,
      latitude,
      longitude,
      isDefault
    } = req.body;

    // Validate required fields
    if (
      !recipientName?.trim() ||
      !phone?.trim() ||
      !streetAddress?.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Recipient name, phone and street address are required."
      });
      return;
    }

    // Validate optional coordinates
    if (
      (latitude != null && (
        typeof latitude !== "number" ||
        !Number.isFinite(latitude) ||
        latitude < -90 ||
        latitude > 90
      )) ||
      (longitude != null && (
        typeof longitude !== "number" ||
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180
      ))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid delivery coordinates."
      });
      return;
    }

    // Restrict delivery to Somone
    const deliveryCity = city?.trim() || "Somone";

    if (deliveryCity.toLowerCase() !== "somone") {
      res.status(400).json({
        success: false,
        message: "We currently deliver only in Somone."
      });
      return;
    }

    const makeDefault = isDefault === true;

    // Create address
    const address = await prisma.$transaction(async (tx) => {

      // Remove default status from other addresses
      if (makeDefault) {
        await tx.address.updateMany({
          where: {
            userId: req.userId!,
            isDefault: true
          },
          data: {
            isDefault: false
          }
        });
      }

      // Create new address
      return await tx.address.create({
        data: {
          userId: req.userId!,
          label: label?.trim() || null,
          recipientName: recipientName.trim(),
          phone: phone.trim(),
          streetAddress: streetAddress.trim(),
          city: deliveryCity,
          region: region?.trim() || null,
          deliveryInstructions:
            deliveryInstructions?.trim() || null,
          latitude: latitude ?? null,
          longitude: longitude ?? null,
          isDefault: makeDefault
        }
      });
    });

    res.status(201).json({
      success: true,
      message: "Delivery address created successfully!",
      data: address
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to create delivery address."
    });
  }
});

// =====================================================
// GET ALL CUSTOMER ADDRESSES
// GET /api/addresses
// AUTHENTICATED USERS
// =====================================================

router.get("/", authenticate, async (req, res) => {
  try {
    const addresses = await prisma.address.findMany({
      where: {
        userId: req.userId!
      },
      orderBy: [
        { isDefault: "desc" },
        { createdAt: "desc" }
      ]
    });

    res.status(200).json({
      success: true,
      message: "Addresses retrieved successfully!",
      data: addresses
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve addresses."
    });
  }
});

// =====================================================
// GET ONE ADDRESS
// GET /api/addresses/:id
// AUTHENTICATED USERS
// =====================================================

router.get("/:id", authenticate, async (req, res) => {
  try {
    const addressId = Number(req.params.id);

    if (!Number.isInteger(addressId) || addressId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid address ID."
      });
      return;
    }

    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: req.userId!
      }
    });

    if (!address) {
      res.status(404).json({
        success: false,
        message: "Address not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Address retrieved successfully!",
      data: address
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve address."
    });
  }
});

// =====================================================
// UPDATE ADDRESS
// PUT /api/addresses/:id
// AUTHENTICATED USERS
// =====================================================

router.put("/:id", authenticate, async (req, res) => {
  try {
    const addressId = Number(req.params.id);

    if (!Number.isInteger(addressId) || addressId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid address ID."
      });
      return;
    }

    const {
      label,
      recipientName,
      phone,
      streetAddress,
      city,
      region,
      deliveryInstructions,
      latitude,
      longitude,
      isDefault
    } = req.body;

    // Check that address belongs to customer
    const existingAddress = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: req.userId!
      }
    });

    if (!existingAddress) {
      res.status(404).json({
        success: false,
        message: "Address not found."
      });
      return;
    }

    // Validate optional fields
    if (
      recipientName !== undefined &&
      (typeof recipientName !== "string" || !recipientName.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Recipient name cannot be empty."
      });
      return;
    }

    if (
      phone !== undefined &&
      (typeof phone !== "string" || !phone.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Phone cannot be empty."
      });
      return;
    }

    if (
      streetAddress !== undefined &&
      (typeof streetAddress !== "string" || !streetAddress.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Street address cannot be empty."
      });
      return;
    }

    if (
      (latitude !== undefined && latitude !== null &&
        (typeof latitude !== "number" ||
          !Number.isFinite(latitude) ||
          latitude < -90 || latitude > 90)) ||
      (longitude !== undefined && longitude !== null &&
        (typeof longitude !== "number" ||
          !Number.isFinite(longitude) ||
          longitude < -180 || longitude > 180))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid delivery coordinates."
      });
      return;
    }

    const updatedCity = city === undefined
      ? existingAddress.city
      : typeof city === "string"
        ? city.trim()
        : "";

    if (updatedCity.toLowerCase() !== "somone") {
      res.status(400).json({
        success: false,
        message: "We currently deliver only in Somone."
      });
      return;
    }

    const makeDefault = isDefault === true;

    const updatedAddress = await prisma.$transaction(async (tx) => {

      if (makeDefault) {
        await tx.address.updateMany({
          where: {
            userId: req.userId!,
            isDefault: true,
            id: { not: addressId }
          },
          data: {
            isDefault: false
          }
        });
      }

      return await tx.address.update({
        where: {
          id: addressId
        },
        data: {
          ...(label !== undefined && {
            label: typeof label === "string" ? label.trim() || null : null
          }),
          ...(recipientName !== undefined && {
            recipientName: recipientName.trim()
          }),
          ...(phone !== undefined && {
            phone: phone.trim()
          }),
          ...(streetAddress !== undefined && {
            streetAddress: streetAddress.trim()
          }),
          ...(city !== undefined && {
            city: updatedCity
          }),
          ...(region !== undefined && {
            region: typeof region === "string" ? region.trim() || null : null
          }),
          ...(deliveryInstructions !== undefined && {
            deliveryInstructions:
              typeof deliveryInstructions === "string"
                ? deliveryInstructions.trim() || null
                : null
          }),
          ...(latitude !== undefined && { latitude }),
          ...(longitude !== undefined && { longitude }),
          ...(isDefault !== undefined && {
            isDefault: makeDefault
          })
        }
      });
    });

    res.status(200).json({
      success: true,
      message: "Address updated successfully!",
      data: updatedAddress
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to update address."
    });
  }
});

// =====================================================
// DELETE ADDRESS
// DELETE /api/addresses/:id
// AUTHENTICATED USERS
// =====================================================

router.delete("/:id", authenticate, async (req, res) => {
  try {
    const addressId = Number(req.params.id);

    if (!Number.isInteger(addressId) || addressId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid address ID."
      });
      return;
    }

    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: req.userId!
      }
    });

    if (!address) {
      res.status(404).json({
        success: false,
        message: "Address not found."
      });
      return;
    }

    await prisma.address.delete({
      where: {
        id: addressId
      }
    });

    res.status(200).json({
      success: true,
      message: "Address deleted successfully!"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to delete address."
    });
  }
});

// =====================================================
// EXPORT ROUTER
// =====================================================

export default router;
