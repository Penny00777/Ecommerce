import { Router } from "express";
import {
  register,
  login,
  logout,
  refresh,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller";
import { authenticate, AuthenticatedRequest } from "../middlewares/auth.middleware";
import { prisma } from "../lib/prisma";
import { handleError, AppError } from "../utils/errors";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.post("/refresh", refresh);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Get current authenticated user details
router.get("/me", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
    });
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return res.status(200).json({
      id: user.id,
      email: user.email,
      name: `${user.firstName} ${user.lastName}`.trim(),
      role: user.role,
      isVerified: user.isVerified,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (error) {
    handleError(error, res);
  }
});

export default router;
