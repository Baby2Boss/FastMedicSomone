
import { Request, Response, NextFunction } from "express";
import { UserRole } from "@prisma/client";
import prisma from "../prisma.js";

export const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // 1. Check whether the user is authenticated
      if (!req.userId) {
        res.status(401).json({
          success: false,
          message: "Authentication required."
        });
        return;
      }

      // 2. Find the user's current role in the database
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: { role: true }
      });

      if (!user) {
        res.status(401).json({
          success: false,
          message: "User account not found."
        });
        return;
      }

      // 3. Check whether the role is allowed
      if (!allowedRoles.includes(user.role)) {
        res.status(403).json({
          success: false,
          message: "Access denied. You don't have permission."
        });
        return;
      }

      // 4. Allow access
      next();

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Authorization error."
      });
    }
  };
};
