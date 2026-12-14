
import express from "express";
import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = express.Router();

// =====================================================
// GET MY NOTIFICATIONS
// GET /api/notifications
// AUTHENTICATED USERS
// =====================================================

router.get("/", authenticate, async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: {
        userId: req.userId
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const unreadCount = await prisma.notification.count({
      where: {
        userId: req.userId,
        isRead: false
      }
    });

    res.status(200).json({
      success: true,
      message: "Notifications retrieved successfully!",
      data: {
        notifications,
        unreadCount
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve notifications."
    });
  }
});

// =====================================================
// MARK ONE NOTIFICATION AS READ
// PATCH /api/notifications/:id/read
// AUTHENTICATED USERS
// =====================================================

router.patch("/:id/read", authenticate, async (req, res) => {
  try {
    const notificationId = Number(req.params.id);

    if (!Number.isInteger(notificationId) || notificationId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid notification ID."
      });
      return;
    }

    const result = await prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId: req.userId
      },
      data: {
        isRead: true
      }
    });

    if (result.count === 0) {
      res.status(404).json({
        success: false,
        message: "Notification not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read!"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to update notification."
    });
  }
});

// =====================================================
// MARK ALL NOTIFICATIONS AS READ
// PATCH /api/notifications/read-all
// AUTHENTICATED USERS
// =====================================================

router.patch("/read-all", authenticate, async (req, res) => {
  try {
    const result = await prisma.notification.updateMany({
      where: {
        userId: req.userId,
        isRead: false
      },
      data: {
        isRead: true
      }
    });

    res.status(200).json({
      success: true,
      message: "All notifications marked as read!",
      data: {
        updatedCount: result.count
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to update notifications."
    });
  }
});

// =====================================================
// DELETE ONE NOTIFICATION
// DELETE /api/notifications/:id
// AUTHENTICATED USERS
// =====================================================

router.delete("/:id", authenticate, async (req, res) => {
  try {
    const notificationId = Number(req.params.id);

    if (!Number.isInteger(notificationId) || notificationId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid notification ID."
      });
      return;
    }

    const result = await prisma.notification.deleteMany({
      where: {
        id: notificationId,
        userId: req.userId
      }
    });

    if (result.count === 0) {
      res.status(404).json({
        success: false,
        message: "Notification not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully!"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to delete notification."
    });
  }
});

export default router;
