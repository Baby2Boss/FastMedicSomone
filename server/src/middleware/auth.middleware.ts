
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Add userId to Express Request
declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {

  // 1. Get token from cookie
  const token = req.cookies?.token;

  if (!token) {
    res.status(401).json({
      success: false,
      message: "Authentication required. Please log in."
    });
    return;
  }

  // 2. Get JWT secret
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    res.status(500).json({
      success: false,
      message: "Authentication configuration error."
    });
    return;
  }

  try {
    // 3. Verify JWT
    const decoded = jwt.verify(token, secret);

    // 4. Check token payload
    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "number"
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token."
      });
      return;
    }

    // 5. Attach user ID to request
    req.userId = decoded.userId;

    // 6. Allow request to continue
    next();

  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please log in again."
    });
  }
};
