import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { AppError, handleError } from "../utils/errors";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  UserDTO,
} from "../lib/shared";

const COOKIE_NAME = "jid";

const setRefreshCookie = (res: Response, token: string) => {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

const mapToUserDTO = (user: any): UserDTO => {
  return {
    id: user.id,
    email: user.email,
    name: `${user.firstName} ${user.lastName}`.trim(),
    role: user.role,
    isVerified: user.isVerified,
    createdAt: user.createdAt.toISOString(),
  };
};

export const register = async (req: Request, res: Response) => {
  try {
    const validated = registerSchema.parse(req.body);
    const email = validated.email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      throw new AppError("Email is already registered", 400);
    }

    const passwordHash = await bcrypt.hash(validated.password, 12);
    const name = validated.name || "";
    const [firstName, ...lastNames] = name.trim().split(" ");
    const lastName = lastNames.join(" ") || "";

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: firstName || "User",
        lastName: lastName || "",
        isVerified: true,
      },
    });

    const payload = { userId: user.id, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await prisma.refreshToken.deleteMany({ where: { userId: user.id } });
    await prisma.refreshToken.create({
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
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const validated = loginSchema.parse(req.body);
    const email = validated.email.toLowerCase().trim();

    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const isMatch = await bcrypt.compare(validated.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError("Invalid email or password", 401);
    }

    const payload = { userId: user.id, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await prisma.refreshToken.deleteMany({ where: { userId: user.id } });
    await prisma.refreshToken.create({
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
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (token) {
      await prisma.refreshToken.deleteMany({ where: { token } });
    }

    res.clearCookie(COOKIE_NAME);
    return res.status(200).json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    handleError(error, res);
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (!token) {
      throw new AppError("No refresh token provided", 401);
    }

    // 1. Verify token signature and expiry
    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch {
      throw new AppError("Invalid or expired refresh token", 401);
    }

    // 2. Check token in DB
    const dbToken = await prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!dbToken || dbToken.expiresAt < new Date()) {
      if (dbToken) {
        await prisma.refreshToken.delete({ where: { id: dbToken.id } });
      }
      throw new AppError("Refresh token expired or invalid", 401);
    }

    // 3. Rotate refresh token (Security best practice)
    const newPayload = { userId: dbToken.user.id, role: dbToken.user.role };
    const newAccessToken = generateAccessToken(newPayload);
    const newRefreshToken = generateRefreshToken(newPayload);

    // Delete old, insert new
    await prisma.$transaction([
      prisma.refreshToken.delete({ where: { id: dbToken.id } }),
      prisma.refreshToken.create({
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
  } catch (error) {
    handleError(error, res);
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const validated = forgotPasswordSchema.parse(req.body);
    const email = validated.email.toLowerCase().trim();

    const user = await prisma.user.findUnique({
      where: { email },
    });

    let resetLink: string | undefined;

    if (user) {
      const resetToken =
        Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const resetTokenExpires = new Date(Date.now() + 3600000);

      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetToken,
          resetTokenExpires,
        },
      });

      resetLink = `http://localhost:3000/reset-password?token=${resetToken}`;
      console.log(`[MOCK EMAIL] Password Reset Link: ${resetLink}`);
    }

    const responseBody: {
      success: boolean;
      message: string;
      resetLink?: string;
    } = {
      success: true,
      message: "If the email is registered, a password reset link has been generated.",
    };

    if (user && process.env.NODE_ENV === "development" && resetLink) {
      responseBody.resetLink = resetLink;
    }

    return res.status(200).json(responseBody);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const validated = resetPasswordSchema.parse(req.body);

    const user = await prisma.user.findFirst({
      where: {
        resetToken: validated.token,
        resetTokenExpires: { gt: new Date() },
      },
    });

    if (!user) {
      throw new AppError("Invalid or expired password reset token", 400);
    }

    const passwordHash = await bcrypt.hash(validated.password, 12);
    await prisma.user.update({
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
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};
