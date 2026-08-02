"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const prisma_1 = require("../lib/prisma");
const errors_1 = require("../utils/errors");
const router = (0, express_1.Router)();
router.post("/register", auth_controller_1.register);
router.post("/login", auth_controller_1.login);
router.post("/logout", auth_controller_1.logout);
router.post("/refresh", auth_controller_1.refresh);
router.post("/forgot-password", auth_controller_1.forgotPassword);
router.post("/reset-password", auth_controller_1.resetPassword);
// Get current authenticated user details
router.get("/me", auth_middleware_1.authenticate, async (req, res) => {
    try {
        if (!req.user) {
            throw new errors_1.AppError("Not authenticated", 401);
        }
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: req.user.userId },
        });
        if (!user) {
            throw new errors_1.AppError("User not found", 404);
        }
        return res.status(200).json({
            id: user.id,
            email: user.email,
            name: `${user.firstName} ${user.lastName}`.trim(),
            role: user.role,
            isVerified: user.isVerified,
            createdAt: user.createdAt.toISOString(),
        });
    }
    catch (error) {
        (0, errors_1.handleError)(error, res);
    }
});
exports.default = router;
