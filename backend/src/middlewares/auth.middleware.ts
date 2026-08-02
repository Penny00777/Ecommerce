import { Request, Response, NextFunction } from "express";
import { verifyAccessToken, JWTPayload } from "../utils/jwt";
import { AppError, handleError } from "../utils/errors";

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

export const authenticate = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Access token required", 401);
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (error: any) {
    if (error.name === "TokenExpiredError") {
      return handleError(new AppError("Access token expired", 401), res);
    }
    handleError(new AppError("Invalid or expired access token", 401), res);
  }
};

export const authorize = (roles: Array<"USER" | "ADMIN">) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AppError("Unauthorized", 401);
      }

      if (!roles.includes(req.user.role)) {
        throw new AppError("Forbidden: Insufficient permissions", 403);
      }

      next();
    } catch (error) {
      handleError(error, res);
    }
  };
};
