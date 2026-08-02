"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPassword = exports.forgotPassword = exports.refresh = exports.logout = exports.login = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = require("../lib/prisma");
const errors_1 = require("../utils/errors");
const jwt_1 = require("../utils/jwt");
const shared_1 = require("../lib/shared");
const COOKIE_NAME = "jid";
const setRefreshCookie = (res, token) => {
    res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
};
const mapToUserDTO = (user) => {
    return {
        id: user.id,
        email: user.email,
        name: `${user.firstName} ${user.lastName}`.trim(),
        role: user.role,
        isVerified: user.isVerified,
        createdAt: user.createdAt.toISOString(),
    };
};
const register = async (req, res) => {
    try {
        const validated = shared_1.registerSchema.parse(req.body);
        const email = validated.email.toLowerCase().trim();
        const existingUser = await prisma_1.prisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            throw new errors_1.AppError("Email is already registered", 400);
        }
        const passwordHash = await bcryptjs_1.default.hash(validated.password, 12);
        const name = validated.name || "";
        const [firstName, ...lastNames] = name.trim().split(" ");
        const lastName = lastNames.join(" ") || "";
        const user = await prisma_1.prisma.user.create({
            data: {
                email,
                passwordHash,
                firstName: firstName || "User",
                lastName: lastName || "",
                isVerified: true,
            },
        });
        const payload = { userId: user.id, role: user.role };
        const accessToken = (0, jwt_1.generateAccessToken)(payload);
        const refreshToken = (0, jwt_1.generateRefreshToken)(payload);
        await prisma_1.prisma.refreshToken.deleteMany({ where: { userId: user.id } });
        await prisma_1.prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });
        setRefreshCookie(res, refreshToken);
        return res.status(201).json({
            user: mapToUserDTO(user),
            accessToken,
        });
    }
    catch (error) {
        if (error.name === "ZodError") {
            return res.status(400).json({ success: false, errors: error.errors });
        }
        (0, errors_1.handleError)(error, res);
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const validated = shared_1.loginSchema.parse(req.body);
        const email = validated.email.toLowerCase().trim();
        const user = await prisma_1.prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            throw new errors_1.AppError("Invalid email or password", 401);
        }
        const isMatch = await bcryptjs_1.default.compare(validated.password, user.passwordHash);
        if (!isMatch) {
            throw new errors_1.AppError("Invalid email or password", 401);
        }
        const payload = { userId: user.id, role: user.role };
        const accessToken = (0, jwt_1.generateAccessToken)(payload);
        const refreshToken = (0, jwt_1.generateRefreshToken)(payload);
        await prisma_1.prisma.refreshToken.deleteMany({ where: { userId: user.id } });
        await prisma_1.prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });
        setRefreshCookie(res, refreshToken);
        return res.status(200).json({
            user: mapToUserDTO(user),
            accessToken,
        });
    }
    catch (error) {
        if (error.name === "ZodError") {
            return res.status(400).json({ success: false, errors: error.errors });
        }
        (0, errors_1.handleError)(error, res);
    }
};
exports.login = login;
const logout = async (req, res) => {
    try {
        const token = req.cookies[COOKIE_NAME];
        if (token) {
            await prisma_1.prisma.refreshToken.deleteMany({ where: { token } });
        }
        res.clearCookie(COOKIE_NAME);
        return res.status(200).json({ success: true, message: "Logged out successfully" });
    }
    catch (error) {
        (0, errors_1.handleError)(error, res);
    }
};
exports.logout = logout;
const refresh = async (req, res) => {
    try {
        const token = req.cookies[COOKIE_NAME];
        if (!token) {
            throw new errors_1.AppError("No refresh token provided", 401);
        }
        // 1. Verify token signature and expiry
        let payload;
        try {
            payload = (0, jwt_1.verifyRefreshToken)(token);
        }
        catch {
            throw new errors_1.AppError("Invalid or expired refresh token", 401);
        }
        // 2. Check token in DB
        const dbToken = await prisma_1.prisma.refreshToken.findUnique({
            where: { token },
            include: { user: true },
        });
        if (!dbToken || dbToken.expiresAt < new Date()) {
            if (dbToken) {
                await prisma_1.prisma.refreshToken.delete({ where: { id: dbToken.id } });
            }
            throw new errors_1.AppError("Refresh token expired or invalid", 401);
        }
        // 3. Rotate refresh token (Security best practice)
        const newPayload = { userId: dbToken.user.id, role: dbToken.user.role };
        const newAccessToken = (0, jwt_1.generateAccessToken)(newPayload);
        const newRefreshToken = (0, jwt_1.generateRefreshToken)(newPayload);
        // Delete old, insert new
        await prisma_1.prisma.$transaction([
            prisma_1.prisma.refreshToken.delete({ where: { id: dbToken.id } }),
            prisma_1.prisma.refreshToken.create({
                data: {
                    token: newRefreshToken,
                    userId: dbToken.user.id,
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                },
            }),
        ]);
        setRefreshCookie(res, newRefreshToken);
        return res.status(200).json({
            user: mapToUserDTO(dbToken.user),
            accessToken: newAccessToken,
        });
    }
    catch (error) {
        (0, errors_1.handleError)(error, res);
    }
};
exports.refresh = refresh;
const forgotPassword = async (req, res) => {
    try {
        const validated = shared_1.forgotPasswordSchema.parse(req.body);
        const email = validated.email.toLowerCase().trim();
        const user = await prisma_1.prisma.user.findUnique({
            where: { email },
        });
        let resetLink;
        if (user) {
            const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
            const resetTokenExpires = new Date(Date.now() + 3600000);
            await prisma_1.prisma.user.update({
                where: { id: user.id },
                data: {
                    resetToken,
                    resetTokenExpires,
                },
            });
            resetLink = `http://localhost:3000/reset-password?token=${resetToken}`;
            console.log(`[MOCK EMAIL] Password Reset Link: ${resetLink}`);
        }
        const responseBody = {
            success: true,
            message: "If the email is registered, a password reset link has been generated.",
        };
        if (user && process.env.NODE_ENV === "development" && resetLink) {
            responseBody.resetLink = resetLink;
        }
        return res.status(200).json(responseBody);
    }
    catch (error) {
        if (error.name === "ZodError") {
            return res.status(400).json({ success: false, errors: error.errors });
        }
        (0, errors_1.handleError)(error, res);
    }
};
exports.forgotPassword = forgotPassword;
const resetPassword = async (req, res) => {
    try {
        const validated = shared_1.resetPasswordSchema.parse(req.body);
        const user = await prisma_1.prisma.user.findFirst({
            where: {
                resetToken: validated.token,
                resetTokenExpires: { gt: new Date() },
            },
        });
        if (!user) {
            throw new errors_1.AppError("Invalid or expired password reset token", 400);
        }
        const passwordHash = await bcryptjs_1.default.hash(validated.password, 12);
        await prisma_1.prisma.user.update({
            where: { id: user.id },
            data: {
                passwordHash,
                resetToken: null,
                resetTokenExpires: null,
            },
        });
        return res.status(200).json({
            success: true,
            message: "Password reset successfully. You can now log in.",
        });
    }
    catch (error) {
        if (error.name === "ZodError") {
            return res.status(400).json({ success: false, errors: error.errors });
        }
        (0, errors_1.handleError)(error, res);
    }
};
exports.resetPassword = resetPassword;
